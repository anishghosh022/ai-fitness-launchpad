import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

const tokenInput = z.object({ accessToken: z.string() });

export const getUserProfile = createServerFn({ method: "POST" })
  .inputValidator(tokenInput)
  .handler(async ({ data }) => {
    const { createClient } = await import("@supabase/supabase-js");
    const supabase = createClient(
      process.env.VITE_SUPABASE_URL!,
      process.env.VITE_SUPABASE_ANON_KEY!,
      { global: { headers: { Authorization: `Bearer ${data.accessToken}` } } },
    );

    const { data: profile, error } = await supabase.from("profiles").select("*").single();
    if (error) throw new Error(error.message);
    return profile;
  });

export const getDashboardStats = createServerFn({ method: "POST" })
  .inputValidator(tokenInput)
  .handler(async ({ data }) => {
    const { createClient } = await import("@supabase/supabase-js");
    const supabase = createClient(
      process.env.VITE_SUPABASE_URL!,
      process.env.VITE_SUPABASE_ANON_KEY!,
      { global: { headers: { Authorization: `Bearer ${data.accessToken}` } } },
    );

    // Fetch all completed sessions in last 365 days — used for totals, streak, and chart
    const oneYearAgo = new Date();
    oneYearAgo.setFullYear(oneYearAgo.getFullYear() - 1);

    const { data: sessions } = await supabase
      .from("workout_sessions")
      .select("duration_minutes, calories_burned, ai_form_score, completed_at")
      .not("completed_at", "is", null)
      .gte("completed_at", oneYearAgo.toISOString())
      .order("completed_at", { ascending: false });

    const all = sessions ?? [];

    // ── Total stats ──────────────────────────────────────────────────────────
    const totalWorkouts = all.length;
    const totalMinutes = all.reduce((s, r) => s + (r.duration_minutes ?? 0), 0);

    // ── Current streak ───────────────────────────────────────────────────────
    const sessionDates = new Set(all.map((s) => new Date(s.completed_at!).toDateString()));
    let currentStreak = 0;
    const today = new Date();
    const todayStr = today.toDateString();
    const yesterday = new Date(today);
    yesterday.setDate(today.getDate() - 1);

    // Start counting from today if there's a session today, else from yesterday
    const cursor = sessionDates.has(todayStr) ? new Date(today) : new Date(yesterday);

    while (sessionDates.has(cursor.toDateString())) {
      currentStreak++;
      cursor.setDate(cursor.getDate() - 1);
    }

    // ── Weekly stats (last 7 calendar days) ──────────────────────────────────
    const sevenDaysAgo = new Date(today);
    sevenDaysAgo.setDate(today.getDate() - 7);
    const weekly = all.filter((s) => new Date(s.completed_at!) >= sevenDaysAgo);
    const weeklyWorkouts = weekly.length;
    const weeklyMinutes = weekly.reduce((s, r) => s + (r.duration_minutes ?? 0), 0);
    const weeklyCalories = weekly.reduce((s, r) => s + (r.calories_burned ?? 0), 0);

    // ── Average form score (last 5 sessions that have a score) ───────────────
    const scored = all.filter((s) => s.ai_form_score !== null).slice(0, 5);
    const avgFormScore =
      scored.length > 0
        ? Math.round(scored.reduce((s, r) => s + r.ai_form_score!, 0) / scored.length)
        : null;

    // ── 7-day chart data (one point per day, oldest first) ───────────────────
    const DAY_NAMES = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    const chartData = Array.from({ length: 7 }, (_, i) => {
      const d = new Date(today);
      d.setDate(today.getDate() - (6 - i));
      const dateStr = d.toDateString();
      const day = all.filter((s) => new Date(s.completed_at!).toDateString() === dateStr);
      return {
        day: DAY_NAMES[d.getDay()],
        calories: day.reduce((s, r) => s + (r.calories_burned ?? 0), 0),
        duration: day.reduce((s, r) => s + (r.duration_minutes ?? 0), 0),
      };
    });

    return {
      totalWorkouts,
      totalMinutes,
      currentStreak,
      weeklyWorkouts,
      weeklyMinutes,
      weeklyCalories,
      avgFormScore,
      chartData,
    };
  });

export type DashboardStats = Awaited<ReturnType<typeof getDashboardStats>>;
