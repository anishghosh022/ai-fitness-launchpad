import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

const tokenInput = z.object({ accessToken: z.string() });

function toDateStr(isoStr: string): string {
  return isoStr.split("T")[0];
}

export const getProgressData = createServerFn({ method: "POST" })
  .inputValidator(tokenInput)
  .handler(async ({ data }) => {
    const { createClient } = await import("@supabase/supabase-js");
    const supabase = createClient(
      process.env.VITE_SUPABASE_URL!,
      process.env.VITE_SUPABASE_ANON_KEY!,
      { global: { headers: { Authorization: `Bearer ${data.accessToken}` } } },
    );

    // Single batched fetch — 2 parallel queries, no waterfall
    const [sessionsResult, analysisResult] = await Promise.all([
      supabase
        .from("workout_sessions")
        .select("id, workout_title, duration_minutes, calories_burned, ai_form_score, completed_at")
        .not("completed_at", "is", null)
        .order("completed_at", { ascending: true }),
      supabase
        .from("ai_analysis_results")
        .select("exercise_name, rep_count, form_score, recorded_at")
        .order("recorded_at", { ascending: true }),
    ]);

    const sessions = sessionsResult.data ?? [];
    const analyses = analysisResult.data ?? [];

    // ── Streak calculations ─────────────────────────────────────────────
    // Unique sorted ISO date strings (YYYY-MM-DD)
    const uniqueDates = [...new Set(sessions.map((s) => toDateStr(s.completed_at!)))].sort();

    // Longest streak: walk sorted dates, count consecutive days
    let longestStreak = 0;
    let currentRun = 0;
    for (let i = 0; i < uniqueDates.length; i++) {
      if (i === 0) {
        currentRun = 1;
      } else {
        // Check if this date is exactly 1 day after the previous
        const prev = new Date(uniqueDates[i - 1] + "T12:00:00Z");
        prev.setUTCDate(prev.getUTCDate() + 1);
        if (toDateStr(prev.toISOString()) === uniqueDates[i]) {
          currentRun++;
        } else {
          currentRun = 1;
        }
      }
      longestStreak = Math.max(longestStreak, currentRun);
    }

    // Current streak: walk backwards from today/yesterday
    const dateSet = new Set(uniqueDates);
    const now = new Date();
    const todayStr = toDateStr(now.toISOString());
    const yesterdayD = new Date(now);
    yesterdayD.setUTCDate(now.getUTCDate() - 1);
    const yesterdayStr = toDateStr(yesterdayD.toISOString());

    let currentStreak = 0;
    const startStr = dateSet.has(todayStr) ? todayStr : yesterdayStr;
    if (dateSet.has(startStr)) {
      const cursor = new Date(startStr + "T12:00:00Z");
      while (dateSet.has(toDateStr(cursor.toISOString()))) {
        currentStreak++;
        cursor.setUTCDate(cursor.getUTCDate() - 1);
      }
    }

    const lastWorkoutDate = sessions.length > 0 ? sessions[sessions.length - 1].completed_at : null;

    // ── Personal Records per exercise ───────────────────────────────────
    const prMap: Record<string, { maxReps: number; bestFormScore: number | null; date: string }> =
      {};
    for (const a of analyses) {
      const ex = a.exercise_name;
      if (!prMap[ex]) {
        prMap[ex] = { maxReps: a.rep_count, bestFormScore: a.form_score, date: a.recorded_at };
      } else {
        if (a.rep_count > prMap[ex].maxReps) {
          prMap[ex].maxReps = a.rep_count;
          prMap[ex].date = a.recorded_at;
        }
        if (
          a.form_score !== null &&
          (prMap[ex].bestFormScore === null || a.form_score > prMap[ex].bestFormScore)
        ) {
          prMap[ex].bestFormScore = a.form_score;
        }
      }
    }

    // Best single-session calories and form score (global records)
    const bestCalories = sessions.reduce((max, s) => Math.max(max, s.calories_burned ?? 0), 0);
    const bestFormScore = sessions.reduce((max, s) => Math.max(max, s.ai_form_score ?? 0), 0);

    // ── Analytics overview ──────────────────────────────────────────────
    const totalWorkouts = sessions.length;
    const totalCalories = sessions.reduce((s, r) => s + (r.calories_burned ?? 0), 0);
    const totalMinutes = sessions.reduce((s, r) => s + (r.duration_minutes ?? 0), 0);

    const scoredSessions = sessions.filter((s) => s.ai_form_score !== null);
    const avgFormScore =
      scoredSessions.length > 0
        ? Math.round(
            scoredSessions.reduce((s, r) => s + r.ai_form_score!, 0) / scoredSessions.length,
          )
        : null;

    // Most performed exercise (by session count)
    const exerciseCounts: Record<string, number> = {};
    for (const a of analyses) {
      exerciseCounts[a.exercise_name] = (exerciseCounts[a.exercise_name] ?? 0) + 1;
    }
    const mostPerformed =
      Object.entries(exerciseCounts).sort((a, b) => b[1] - a[1])[0]?.[0] ?? null;

    // Strongest exercise (highest average form score)
    const exerciseFormScores: Record<string, number[]> = {};
    for (const a of analyses) {
      if (a.form_score !== null) {
        if (!exerciseFormScores[a.exercise_name]) exerciseFormScores[a.exercise_name] = [];
        exerciseFormScores[a.exercise_name].push(a.form_score);
      }
    }
    const strongestExercise =
      Object.entries(exerciseFormScores)
        .map(([ex, scores]) => ({
          ex,
          avg: scores.reduce((s, n) => s + n, 0) / scores.length,
        }))
        .sort((a, b) => b.avg - a.avg)[0]?.ex ?? null;

    // ── Improvement trends (last 30 days vs previous 30 days) ──────────
    const thirtyDaysAgo = new Date(now);
    thirtyDaysAgo.setDate(now.getDate() - 30);
    const sixtyDaysAgo = new Date(now);
    sixtyDaysAgo.setDate(now.getDate() - 60);

    const recentAnalyses = analyses.filter((a) => new Date(a.recorded_at) >= thirtyDaysAgo);
    const prevAnalyses = analyses.filter(
      (a) => new Date(a.recorded_at) >= sixtyDaysAgo && new Date(a.recorded_at) < thirtyDaysAgo,
    );

    const improvements: {
      exercise: string;
      metric: "reps" | "form";
      change: number;
      unit: string;
    }[] = [];

    const allExercises = [...new Set(analyses.map((a) => a.exercise_name))];
    for (const ex of allExercises) {
      const recent = recentAnalyses.filter((a) => a.exercise_name === ex);
      const prev = prevAnalyses.filter((a) => a.exercise_name === ex);
      if (!recent.length || !prev.length) continue;

      // Rep improvement
      const recentMaxReps = Math.max(...recent.map((a) => a.rep_count));
      const prevMaxReps = Math.max(...prev.map((a) => a.rep_count));
      if (prevMaxReps > 0 && recentMaxReps !== prevMaxReps) {
        improvements.push({
          exercise: ex,
          metric: "reps",
          change: recentMaxReps - prevMaxReps,
          unit: "reps",
        });
      }

      // Form score improvement (only surface changes ≥ 2%)
      const recentScored = recent.filter((a) => a.form_score !== null);
      const prevScored = prev.filter((a) => a.form_score !== null);
      if (recentScored.length && prevScored.length) {
        const recentAvg = recentScored.reduce((s, a) => s + a.form_score!, 0) / recentScored.length;
        const prevAvg = prevScored.reduce((s, a) => s + a.form_score!, 0) / prevScored.length;
        const formChange = Math.round(recentAvg - prevAvg);
        if (Math.abs(formChange) >= 2) {
          improvements.push({
            exercise: ex,
            metric: "form",
            change: formChange,
            unit: "%",
          });
        }
      }
    }

    // ── 30-day activity calendar ────────────────────────────────────────
    const activeSet = new Set(uniqueDates);
    const streakCalendar = Array.from({ length: 30 }, (_, i) => {
      const d = new Date(now);
      d.setDate(now.getDate() - (29 - i));
      const dateStr = toDateStr(d.toISOString());
      return { date: dateStr, active: activeSet.has(dateStr) };
    });

    return {
      currentStreak,
      longestStreak,
      lastWorkoutDate,
      personalRecords: prMap,
      bestCalories: bestCalories > 0 ? bestCalories : null,
      bestFormScore: bestFormScore > 0 ? bestFormScore : null,
      totalWorkouts,
      totalCalories,
      totalMinutes,
      avgFormScore,
      mostPerformed,
      strongestExercise,
      improvements,
      streakCalendar,
    };
  });

export type ProgressData = Awaited<ReturnType<typeof getProgressData>>;
