export type ConsistencyTier = "Beginner" | "Building" | "Consistent" | "Strong" | "Elite";

export interface ConsistencyResult {
  score: number;
  tier: ConsistencyTier;
  description: string;
  color: string;
}

/**
 * Generates a 0-100 consistency score from three weighted components:
 *   40% — weekly frequency vs personal goal
 *   30% — current streak as a fraction of longest streak
 *   30% — lifetime volume (veteran threshold: 30 workouts)
 *
 * Pure function — safe to call in useMemo.
 */
export function calcConsistencyScore(
  weeklyWorkouts: number,
  weeklyGoal: number,
  currentStreak: number,
  longestStreak: number,
  totalWorkouts: number,
): ConsistencyResult {
  const freqScore = Math.min(weeklyWorkouts / Math.max(weeklyGoal, 1), 1) * 40;
  const streakRatio = longestStreak > 0 ? currentStreak / longestStreak : 0;
  const streakScore = Math.min(streakRatio, 1) * 30;
  const volumeScore = Math.min(totalWorkouts / 30, 1) * 30;

  const score = Math.round(freqScore + streakScore + volumeScore);

  if (score >= 85)
    return { score, tier: "Elite", description: "Outstanding dedication", color: "#00D084" };
  if (score >= 70)
    return { score, tier: "Strong", description: "Strong consistency", color: "#3B82F6" };
  if (score >= 50)
    return { score, tier: "Consistent", description: "Building great habits", color: "#8B5CF6" };
  if (score >= 30)
    return { score, tier: "Building", description: "Growing momentum", color: "#F59E0B" };
  return { score, tier: "Beginner", description: "Just getting started", color: "#B0B0B0" };
}
