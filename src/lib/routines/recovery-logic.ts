import type { WorkoutSession } from "@/lib/supabase/types";

/**
 * Returns true when recent training load suggests the next session should be
 * a light recovery day rather than a hard workout.
 *
 * Triggers:
 *  - 5+ workouts this calendar week (high frequency)
 *  - 3 consecutive calendar days with at least one completed session
 */
export function shouldSuggestRecovery(
  weeklyWorkouts: number,
  recentSessions: WorkoutSession[],
): boolean {
  if (weeklyWorkouts >= 5) return true;

  const completedDates = new Set(
    recentSessions
      .filter((s) => s.completed_at)
      .map((s) => new Date(s.completed_at!).toDateString()),
  );

  // Count consecutive days ending today
  let consecutive = 0;
  const now = new Date();
  for (let i = 0; i < 3; i++) {
    const d = new Date(now);
    d.setDate(now.getDate() - i);
    if (completedDates.has(d.toDateString())) {
      consecutive++;
    } else {
      break;
    }
  }
  return consecutive >= 3;
}

/**
 * Returns the lowercase exercise titles from the last 3 completed sessions.
 * Used to deprioritize recently performed exercises in the next routine.
 *
 * workout_title values come from exercise.title (e.g. "Squats", "Push-ups").
 */
export function getRecentlyDoneExerciseTitles(recentSessions: WorkoutSession[]): string[] {
  return recentSessions
    .slice(0, 3)
    .filter((s) => s.completed_at && s.workout_title)
    .map((s) =>
      s.workout_title
        .toLowerCase()
        .replace(/^ai:\s*/, "")
        .trim(),
    );
}
