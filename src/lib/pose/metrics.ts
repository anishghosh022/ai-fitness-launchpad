import type { ExerciseType } from "./types";

// ─── Personalization ──────────────────────────────────────────────────────────

export type FitnessLevel = "beginner" | "intermediate" | "advanced";
export type FitnessGoal = "fat_loss" | "muscle_gain" | "endurance" | "general_fitness";

export interface PersonalizationConfig {
  weightKg: number;
  fitnessLevel: FitnessLevel;
  fitnessGoal: FitnessGoal;
}

/** Used when no fitness profile is available — conservative, non-inflated defaults. */
export const DEFAULT_PERSONALIZATION: PersonalizationConfig = {
  weightKg: 70,
  fitnessLevel: "intermediate",
  fitnessGoal: "general_fitness",
};

// ─── MET reference values (Metabolic Equivalent of Task) ─────────────────────
// Source: Compendium of Physical Activities (Ainsworth 2011)
const BASE_MET: Record<ExerciseType, number> = {
  squats: 4.5,
  pushups: 3.8,
  lunges: 4.5,
  "jumping-jacks": 7.5,
  plank: 3.8,
  "mountain-climbers": 8.0,
  situps: 3.8,
  "shoulder-press": 3.5,
  "bicep-curl": 3.0,
  burpees: 8.0,
};

// Small MET modifier per fitness level — accounts for fuller ROM and efficiency gains
// at higher levels (conservative, max 8% increase).
const LEVEL_MET_MODIFIER: Record<FitnessLevel, number> = {
  beginner: 0.9, // shorter ROM, lower overall output
  intermediate: 1.0, // baseline
  advanced: 1.08, // fuller ROM, higher mechanical efficiency
};

// "Standard" reps per minute per exercise at a steady working pace
const STANDARD_RPM: Record<ExerciseType, number> = {
  squats: 15,
  pushups: 12,
  lunges: 12,
  "jumping-jacks": 30,
  plank: 1, // 1 "rep" = 1 second held
  "mountain-climbers": 30,
  situps: 12,
  "shoulder-press": 10,
  "bicep-curl": 12,
  burpees: 10, // ~10 full cycles/min at a working pace
};

// Target reps that constitute a meaningful set — intermediate baseline
const BASE_TARGET_REPS: Record<ExerciseType, number> = {
  squats: 15,
  pushups: 12,
  lunges: 12,
  "jumping-jacks": 20,
  plank: 60, // 60-second hold target at intermediate level
  "mountain-climbers": 40,
  situps: 15,
  "shoulder-press": 10,
  "bicep-curl": 12,
  burpees: 10, // 10 full burpees at intermediate — significant work
};

// Rep target multiplier by fitness level — scales what "100% completion" means
const LEVEL_REP_MULTIPLIER: Record<FitnessLevel, number> = {
  beginner: 0.7, // 70% of standard — achievable entry target
  intermediate: 1.0,
  advanced: 1.35, // 35% above standard — sets a higher bar
};

// Duration (seconds) considered a "full" session
const TARGET_DURATION_SECONDS = 180;

/**
 * MET-based calorie estimation, personalised by weight and fitness level.
 *
 * Formula: MET × levelModifier × weight_kg × duration_hours × intensityMod × formMod
 *
 * Backward-compatible: omitting `config` uses 70 kg / intermediate defaults.
 */
export function estimateCalories(
  exercise: ExerciseType,
  reps: number,
  durationSeconds: number,
  formScore: number,
  config: PersonalizationConfig = DEFAULT_PERSONALIZATION,
): number {
  const met = BASE_MET[exercise] * LEVEL_MET_MODIFIER[config.fitnessLevel];
  const durationHours = Math.max(durationSeconds, 30) / 3600;

  // Intensity: ratio of actual pace to standard pace, clamped 0.7–1.3
  const repsPerMin = durationSeconds > 0 ? (reps / durationSeconds) * 60 : 0;
  const paceRatio = Math.min(repsPerMin / STANDARD_RPM[exercise], 1.3);
  const intensityMod = 0.7 + paceRatio * 0.45; // 0.70 → 1.285

  // Form quality: better form = fuller ROM = slightly more work
  const formMod = 0.9 + (Math.min(Math.max(formScore, 0), 100) / 100) * 0.2;

  const calories = met * config.weightKg * durationHours * intensityMod * formMod;

  console.log("[Metrics] estimateCalories", {
    exercise,
    reps,
    durationSeconds,
    formScore,
    met: met.toFixed(3),
    weightKg: config.weightKg,
    fitnessLevel: config.fitnessLevel,
    durationHours: durationHours.toFixed(4),
    repsPerMin: repsPerMin.toFixed(1),
    intensityMod: intensityMod.toFixed(3),
    formMod: formMod.toFixed(3),
    rawCalories: calories.toFixed(1),
    result: Math.max(1, Math.round(calories)),
  });

  return Math.max(1, Math.round(calories));
}

/**
 * Completion percentage (0–100), scaled to fitness-level rep targets.
 *
 * Beginners reach 100% at a lower rep count — keeps it encouraging.
 * Advanced users need more reps to hit 100% — maintains the challenge.
 *
 * Backward-compatible: omitting `config` uses intermediate defaults.
 */
export function calcCompletionPct(
  exercise: ExerciseType,
  reps: number,
  durationSeconds: number,
  formScore: number,
  config: PersonalizationConfig = DEFAULT_PERSONALIZATION,
): number {
  const baseTarget = BASE_TARGET_REPS[exercise];
  const repTarget = Math.round(baseTarget * LEVEL_REP_MULTIPLIER[config.fitnessLevel]);

  const repCompletion = Math.min(reps / repTarget, 1.0);
  const durationCompletion = Math.min(durationSeconds / TARGET_DURATION_SECONDS, 1.0);

  let completion = Math.max(repCompletion, durationCompletion);

  // Form penalty (universal regardless of level)
  if (formScore < 50) completion *= 0.85;
  if (formScore < 30) completion *= 0.8;

  const result = Math.max(5, Math.round(completion * 100));

  console.log("[Metrics] calcCompletionPct", {
    exercise,
    reps,
    fitnessLevel: config.fitnessLevel,
    baseTarget,
    repTarget,
    repCompletion: repCompletion.toFixed(2),
    durationSeconds,
    durationCompletion: durationCompletion.toFixed(2),
    formScore,
    completion: completion.toFixed(2),
    result,
  });

  return result;
}

/**
 * Calibrates the raw EMA form score to a realistic saved value.
 *
 * The deflation curve is tightened for advanced users (held to a higher standard)
 * and relaxed for beginners (encouraging, rewards effort over precision).
 *
 * Intermediate mapping (unchanged baseline):
 *   raw 100 → 88  |  raw 95 → 84  |  raw 85 → 78  |  raw 75 → 71
 *
 * Beginner mapping (forgiving):
 *   raw 100 → 93  |  raw 95 → 88  |  raw 85 → 82  |  raw 75 → 74
 *
 * Advanced mapping (strict):
 *   raw 100 → 83  |  raw 95 → 79  |  raw 85 → 74  |  raw 75 → 69
 *
 * Backward-compatible: omitting `fitnessLevel` uses intermediate behavior.
 */
export function calibrateFormScore(
  rawScore: number,
  reps: number,
  fitnessLevel: FitnessLevel = "intermediate",
): number {
  if (reps < 3) {
    const capped = Math.min(rawScore, 70);
    console.log("[Metrics] calibrateFormScore — too few reps", {
      rawScore,
      reps,
      fitnessLevel,
      result: capped,
    });
    return capped;
  }

  let calibrated: number;

  if (fitnessLevel === "beginner") {
    // Less deflation — more positive, rewards effort
    if (rawScore >= 95) calibrated = Math.round(rawScore * 0.93);
    else if (rawScore >= 85) calibrated = Math.round(rawScore * 0.96);
    else if (rawScore >= 75) calibrated = Math.round(rawScore * 0.98);
    else calibrated = rawScore;
  } else if (fitnessLevel === "advanced") {
    // Stricter — advanced athletes are held to a higher standard
    if (rawScore >= 95) calibrated = Math.round(rawScore * 0.83);
    else if (rawScore >= 85) calibrated = Math.round(rawScore * 0.87);
    else if (rawScore >= 75) calibrated = Math.round(rawScore * 0.92);
    else calibrated = Math.round(rawScore * 0.95);
  } else {
    // Intermediate — unchanged baseline
    if (rawScore >= 95) calibrated = Math.round(rawScore * 0.88);
    else if (rawScore >= 85) calibrated = Math.round(rawScore * 0.92);
    else if (rawScore >= 75) calibrated = Math.round(rawScore * 0.95);
    else calibrated = rawScore;
  }

  console.log("[Metrics] calibrateFormScore", {
    rawScore,
    reps,
    fitnessLevel,
    result: calibrated,
  });
  return calibrated;
}

/**
 * Formats a duration in whole seconds to a human-readable string.
 * Examples: 45s → "45s", 90s → "1m 30s", 120s → "2 min", 185s → "3m 5s"
 */
export function formatDuration(seconds: number): string {
  const s = Math.max(0, Math.round(seconds));
  if (s < 60) return `${s}s`;
  const mins = Math.floor(s / 60);
  const secs = s % 60;
  if (secs === 0) return `${mins} min`;
  return `${mins}m ${secs}s`;
}

/**
 * Formats decimal minutes (as stored in duration_minutes) for display.
 * Examples: 0.5 → "30s", 1.5 → "1m 30s", 2.0 → "2 min", 3.25 → "3m 15s"
 */
export function formatMinutes(minutes: number | null | undefined): string {
  if (minutes == null) return "—";
  return formatDuration(Math.round(minutes * 60));
}
