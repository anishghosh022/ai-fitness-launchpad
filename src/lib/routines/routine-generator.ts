import type { ExerciseType } from "@/lib/pose/types";
import type {
  FitnessGoal,
  FitnessLevel,
  FitnessProfile,
  WorkoutSession,
} from "@/lib/supabase/types";
import type { DashboardStats } from "@/lib/api/user.functions";
import { EXERCISE_DETAIL_DATA } from "@/lib/exercises/exerciseData";
import type { GeneratedRoutine, RoutineExercise, RoutineType } from "./routine-types";
import { shouldSuggestRecovery, getRecentlyDoneExerciseTitles } from "./recovery-logic";

// ── Seeded pseudo-random number generator (mulberry32) ────────────────────────
// Deterministic: same seed → same sequence. Different day or refresh → new routine.
function seededRNG(seed: number): () => number {
  let s = seed >>> 0;
  return (): number => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) >>> 0;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ── Exercise pool per routine type ────────────────────────────────────────────
const ROUTINE_EXERCISE_POOL: Record<RoutineType, ExerciseType[]> = {
  Strength: ["pushups", "squats", "lunges", "shoulder-press", "bicep-curl", "situps"],
  HIIT: ["jumping-jacks", "mountain-climbers", "burpees", "lunges", "squats", "situps"],
  Core: ["plank", "situps", "mountain-climbers", "squats", "pushups"],
  "Full Body": [
    "burpees",
    "squats",
    "pushups",
    "lunges",
    "jumping-jacks",
    "plank",
    "situps",
    "mountain-climbers",
    "shoulder-press",
    "bicep-curl",
  ],
  Endurance: [
    "burpees",
    "jumping-jacks",
    "mountain-climbers",
    "squats",
    "lunges",
    "plank",
    "situps",
    "pushups",
  ],
  Recovery: ["plank", "situps", "squats", "bicep-curl"],
};

// ── Goal priority score per exercise (0 = neutral, 3 = highest affinity) ─────
const GOAL_EXERCISE_SCORE: Record<FitnessGoal, Record<ExerciseType, number>> = {
  fat_loss: {
    "jumping-jacks": 3,
    "mountain-climbers": 3,
    burpees: 3,
    lunges: 2,
    squats: 2,
    situps: 1,
    plank: 1,
    pushups: 1,
    "shoulder-press": 0,
    "bicep-curl": 0,
  },
  muscle_gain: {
    pushups: 3,
    squats: 3,
    lunges: 2,
    "shoulder-press": 2,
    "bicep-curl": 2,
    situps: 1,
    plank: 1,
    burpees: 2,
    "jumping-jacks": 0,
    "mountain-climbers": 0,
  },
  endurance: {
    "jumping-jacks": 3,
    "mountain-climbers": 3,
    burpees: 3,
    squats: 2,
    lunges: 2,
    plank: 2,
    situps: 1,
    pushups: 1,
    "shoulder-press": 0,
    "bicep-curl": 0,
  },
  general_fitness: {
    squats: 2,
    pushups: 2,
    lunges: 2,
    "jumping-jacks": 2,
    plank: 2,
    "mountain-climbers": 1,
    situps: 1,
    "shoulder-press": 1,
    "bicep-curl": 1,
    burpees: 1,
  },
};

// ── Exercise count by level (Recovery always 3) ───────────────────────────────
const LEVEL_EXERCISE_COUNT: Record<FitnessLevel, number> = {
  beginner: 3,
  intermediate: 4,
  advanced: 5,
};

// ── Rep / hold targets per exercise per level ─────────────────────────────────
const TARGET_REPS: Record<FitnessLevel, Record<ExerciseType, number>> = {
  beginner: {
    squats: 10,
    pushups: 8,
    lunges: 8,
    "jumping-jacks": 30,
    plank: 20,
    "mountain-climbers": 20,
    situps: 10,
    "shoulder-press": 8,
    "bicep-curl": 10,
    burpees: 5,
  },
  intermediate: {
    squats: 15,
    pushups: 12,
    lunges: 12,
    "jumping-jacks": 40,
    plank: 45,
    "mountain-climbers": 30,
    situps: 15,
    "shoulder-press": 10,
    "bicep-curl": 12,
    burpees: 10,
  },
  advanced: {
    squats: 25,
    pushups: 20,
    lunges: 20,
    "jumping-jacks": 60,
    plank: 90,
    "mountain-climbers": 50,
    situps: 25,
    "shoulder-press": 15,
    "bicep-curl": 18,
    burpees: 20,
  },
};

// ── Routine names per type (one picked via RNG) ───────────────────────────────
const ROUTINE_NAMES: Record<RoutineType, string[]> = {
  Strength: ["Upper Body Builder", "Power Circuit", "Strength Session", "Muscle Builder"],
  HIIT: ["Fat Burn Circuit", "Cardio Blast", "HIIT Crusher", "Calorie Torcher"],
  Core: ["Core Power", "Ab Circuit", "Core Stability", "Core & Abs"],
  "Full Body": ["Full Body Blast", "Total Body Circuit", "Complete Workout", "Head-to-Toe"],
  Endurance: ["Endurance Session", "Stamina Builder", "Cardio Circuit", "Endurance Run"],
  Recovery: ["Active Recovery", "Light Movement", "Rest Day Circuit", "Mobility Session"],
};

// ── Routine type options weighted by goal ─────────────────────────────────────
const GOAL_ROUTINE_OPTIONS: Record<FitnessGoal, RoutineType[]> = {
  fat_loss: ["HIIT", "HIIT", "Full Body", "Core", "Endurance"],
  muscle_gain: ["Strength", "Strength", "Full Body", "Core", "HIIT"],
  endurance: ["Endurance", "Endurance", "HIIT", "Full Body", "Core"],
  general_fitness: ["Full Body", "Strength", "HIIT", "Core", "Endurance"],
};

const GOAL_FOCUS_LABEL: Record<FitnessGoal, string> = {
  fat_loss: "Fat Loss",
  muscle_gain: "Muscle Gain",
  endurance: "Endurance",
  general_fitness: "Balanced Fitness",
};

// ── Internal helpers ──────────────────────────────────────────────────────────

function pickRoutineType(goal: FitnessGoal, rng: () => number): RoutineType {
  const options = GOAL_ROUTINE_OPTIONS[goal];
  return options[Math.floor(rng() * options.length)];
}

function pickRoutineName(type: RoutineType, rng: () => number): string {
  const names = ROUTINE_NAMES[type];
  return names[Math.floor(rng() * names.length)];
}

function buildExercisePool(
  type: RoutineType,
  goal: FitnessGoal,
  recentTitles: string[],
  rng: () => number,
): ExerciseType[] {
  const pool = ROUTINE_EXERCISE_POOL[type];
  const goalScores = GOAL_EXERCISE_SCORE[goal];

  const scored = pool.map((id) => {
    const meta = EXERCISE_DETAIL_DATA[id];
    const goalScore = goalScores[id] ?? 0;
    // Penalise exercises that match a recently done session title
    const recentlyDone = recentTitles.some(
      (t) => meta.title.toLowerCase().includes(t) || t.includes(meta.title.toLowerCase()),
    );
    const recencyPenalty = recentlyDone ? -2 : 0;
    const jitter = rng() * 0.4; // small seeded variation within a priority tier
    return { id, score: goalScore + recencyPenalty + jitter };
  });

  return scored.sort((a, b) => b.score - a.score).map((s) => s.id);
}

function buildRoutineExercise(id: ExerciseType, level: FitnessLevel): RoutineExercise {
  const meta = EXERCISE_DETAIL_DATA[id];
  const targetReps = TARGET_REPS[level][id];
  const estimatedMinutes = meta.recommendedDurationMinutes;
  const estimatedCalories = Math.round(meta.estimatedCaloriesPerMinute * estimatedMinutes);

  return {
    exerciseId: id,
    title: meta.title,
    targetReps,
    isTimeBased: meta.isTimeBased,
    estimatedCalories,
    estimatedMinutes,
    category: meta.category,
    intensity: meta.intensity,
  };
}

function buildReasoning(
  type: RoutineType,
  goal: FitnessGoal,
  level: FitnessLevel,
  streak: number,
  weeklyWorkouts: number,
  isRecovery: boolean,
  recentTitles: string[],
): string {
  if (isRecovery) {
    return `You've trained ${weeklyWorkouts} times this week — this lighter session gives muscles time to rebuild stronger for your next push.`;
  }

  const goalPhrases: Record<FitnessGoal, string> = {
    fat_loss: "maximizing calorie burn for your Fat Loss goal",
    muscle_gain: "targeting compound strength movements for your Muscle Gain goal",
    endurance: "building cardiovascular capacity for your Endurance goal",
    general_fitness: "balancing strength and cardio for General Fitness",
  };

  const levelPhrases: Record<FitnessLevel, string> = {
    beginner: "at a beginner-friendly volume",
    intermediate: "at intermediate intensity",
    advanced: "at an advanced challenge level",
  };

  const streakPhrase =
    streak >= 7
      ? ` Your ${streak}-day streak shows elite consistency — this routine keeps the momentum going.`
      : streak >= 3
        ? ` Your ${streak}-day streak is building solid habits.`
        : "";

  const recentPhrase =
    recentTitles.length > 0
      ? ` Exercises selected to balance your recent ${recentTitles[0]} session.`
      : "";

  return `Recommended for ${goalPhrases[goal]}, ${levelPhrases[level]}.${recentPhrase}${streakPhrase}`;
}

// ── Public API ────────────────────────────────────────────────────────────────

/**
 * Generates a personalized workout routine deterministically from a seed.
 *
 * The seed is composed of:
 *   - `dateSeed`: today's date (changes daily → new routine each day)
 *   - `refreshOffset`: incremented by the user's "Refresh" button click
 *
 * This makes the routine stable across re-renders (no flicker) while still
 * giving variety over time and on demand.
 *
 * Pure function — safe to call in useMemo.
 */
export function generateRoutine(
  profile: FitnessProfile | null | undefined,
  stats: DashboardStats | null | undefined,
  recentSessions: WorkoutSession[],
  refreshOffset = 0,
): GeneratedRoutine {
  const goal: FitnessGoal = profile?.fitness_goal ?? "general_fitness";
  const level: FitnessLevel = profile?.fitness_level ?? "intermediate";
  const weeklyWorkouts = stats?.weeklyWorkouts ?? 0;
  const streak = stats?.currentStreak ?? 0;

  // Seed: 24-hour window + refresh counter + goal/level variation
  const dateSeed = Math.floor(Date.now() / 86_400_000);
  const seed = dateSeed * 10000 + refreshOffset * 1000 + goal.length * 7 + level.length * 13;
  const rng = seededRNG(seed);

  const isRecovery = shouldSuggestRecovery(weeklyWorkouts, recentSessions);
  const recentTitles = getRecentlyDoneExerciseTitles(recentSessions);

  const routineType: RoutineType = isRecovery ? "Recovery" : pickRoutineType(goal, rng);

  // Build exercise pool scored by goal affinity, recency, and seeded jitter
  const exercisePool = buildExercisePool(routineType, goal, recentTitles, rng);

  // Recovery always uses 3 exercises at beginner volume
  const count = isRecovery ? 3 : LEVEL_EXERCISE_COUNT[level];
  const selectedIds = exercisePool.slice(0, count);
  const exerciseLevel: FitnessLevel = isRecovery ? "beginner" : level;

  const exercises: RoutineExercise[] = selectedIds.map((id) =>
    buildRoutineExercise(id, exerciseLevel),
  );

  const totalEstimatedMinutes = exercises.reduce((s, e) => s + e.estimatedMinutes, 0);
  const totalEstimatedCalories = exercises.reduce((s, e) => s + e.estimatedCalories, 0);

  const difficulty =
    isRecovery || level === "beginner"
      ? "Beginner"
      : level === "advanced"
        ? "Advanced"
        : "Intermediate";

  const name = pickRoutineName(routineType, rng);
  const aiReasoning = buildReasoning(
    routineType,
    goal,
    level,
    streak,
    weeklyWorkouts,
    isRecovery,
    recentTitles,
  );

  return {
    id: `routine-${seed}`,
    name,
    type: routineType,
    exercises,
    totalEstimatedMinutes,
    totalEstimatedCalories,
    difficulty,
    goalFocus: GOAL_FOCUS_LABEL[goal],
    aiReasoning,
    isRecovery,
  };
}
