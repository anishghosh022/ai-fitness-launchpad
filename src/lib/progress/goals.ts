import type { FitnessLevel, FitnessGoal } from "@/lib/supabase/types";

export interface WeeklyGoals {
  workouts: number;
  caloriesKcal: number;
  activeMinutes: number;
  label: string;
}

/**
 * Returns personalized weekly targets based on the user's fitness goal + level.
 * Pure function — safe to call in useMemo with no side effects.
 */
export function getPersonalizedWeeklyGoals(
  fitnessLevel: FitnessLevel | null | undefined,
  fitnessGoal: FitnessGoal | null | undefined,
): WeeklyGoals {
  let workouts = 3;
  let caloriesKcal = 1200;
  let activeMinutes = 90;
  let label = "General Fitness";

  switch (fitnessGoal) {
    case "fat_loss":
      caloriesKcal = 1500;
      workouts = 4;
      activeMinutes = 120;
      label = "Fat Loss";
      break;
    case "muscle_gain":
      workouts = 5;
      caloriesKcal = 1800;
      activeMinutes = 130;
      label = "Muscle Gain";
      break;
    case "endurance":
      activeMinutes = 200;
      workouts = 4;
      caloriesKcal = 1400;
      label = "Endurance";
      break;
    case "general_fitness":
    default:
      label = "General Fitness";
  }

  if (fitnessLevel === "beginner") {
    workouts = Math.max(workouts - 1, 2);
    caloriesKcal = Math.round(caloriesKcal * 0.7);
    activeMinutes = Math.round(activeMinutes * 0.7);
  } else if (fitnessLevel === "advanced") {
    workouts = Math.min(workouts + 1, 7);
    caloriesKcal = Math.round(caloriesKcal * 1.25);
    activeMinutes = Math.round(activeMinutes * 1.2);
  }

  return { workouts, caloriesKcal, activeMinutes, label };
}
