import type { ExerciseType } from "@/lib/pose/types";
import type { DifficultyLevel } from "@/lib/supabase/types";

export type RoutineType = "Strength" | "HIIT" | "Core" | "Full Body" | "Endurance" | "Recovery";

export interface RoutineExercise {
  exerciseId: ExerciseType;
  title: string;
  targetReps: number;
  isTimeBased: boolean;
  estimatedCalories: number;
  estimatedMinutes: number;
  category: string;
  intensity: "Low" | "Medium" | "High";
}

export interface GeneratedRoutine {
  /** Stable key: `routine-{dateSeed}-{refreshOffset}` */
  id: string;
  name: string;
  type: RoutineType;
  exercises: RoutineExercise[];
  totalEstimatedMinutes: number;
  totalEstimatedCalories: number;
  difficulty: DifficultyLevel;
  goalFocus: string;
  aiReasoning: string;
  isRecovery: boolean;
}
