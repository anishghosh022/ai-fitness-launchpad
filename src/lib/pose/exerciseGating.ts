/**
 * Exercise activation gating — prevents false-positive rep counting by validating
 * that the user's body posture matches the selected exercise before enabling the analyzer.
 *
 * Design constraints:
 *  - Only uses already-smoothed (EMA) landmarks — no extra computation
 *  - All checks are simple arithmetic (a few comparisons per frame)
 *  - Never touches analyzer state machines
 */

import type { ExerciseType, NormalizedLandmarkList } from "./types";

// ── Landmark indices ──────────────────────────────────────────────────────────

const LM = {
  L_SHOULDER: 11, R_SHOULDER: 12,
  L_ELBOW:    13, R_ELBOW:    14,
  L_WRIST:    15, R_WRIST:    16,
  L_HIP:      23, R_HIP:      24,
  L_KNEE:     25, R_KNEE:     26,
  L_ANKLE:    27, R_ANKLE:    28,
} as const;

// ── Gate constants ────────────────────────────────────────────────────────────

/** Minimum confidence to start accumulating stable frames. */
const ACTIVATION_THRESHOLD = 0.58;
/** Once activated, gate stays open unless confidence drops below this. */
const DEACTIVATION_THRESHOLD = 0.32;
/** Consecutive frames ≥ ACTIVATION_THRESHOLD before rep counting starts (~330 ms at 30 fps). */
const STABLE_FRAMES_TO_ACTIVATE = 10;
/** Consecutive frames < DEACTIVATION_THRESHOLD before the gate closes (~1.3 s at 30 fps). */
const UNSTABLE_FRAMES_TO_DEACTIVATE = 40;

/** hipY − shoulderY required for "upright" classification. */
const UPRIGHT_MIN = 0.11;
/** Full upright score reached at this offset. */
const UPRIGHT_FULL = 0.20;
/** hipY − shoulderY maximum for "prone" classification. */
const PRONE_MAX = 0.10;
/** Full prone score at zero or negative offset. */
const PRONE_FULL = 0.04;

// ── Low-level helpers ─────────────────────────────────────────────────────────

function v(lm: NormalizedLandmarkList, i: number): number {
  return lm[i]?.visibility ?? 0;
}

function bestVis(lm: NormalizedLandmarkList, a: number, b: number): number {
  return Math.max(v(lm, a), v(lm, b));
}

function avgVis(lm: NormalizedLandmarkList, indices: readonly number[]): number {
  return indices.reduce((s, i) => s + v(lm, i), 0) / indices.length;
}

/**
 * Returns hipY − shoulderY using the best-visible side.
 * Positive value = person is standing upright.
 * Near-zero  = body is horizontal (prone).
 * Returns null when neither shoulders nor hips are reliably visible.
 */
function verticalOffset(lm: NormalizedLandmarkList): number | null {
  const sVis = bestVis(lm, LM.L_SHOULDER, LM.R_SHOULDER);
  const hVis = bestVis(lm, LM.L_HIP, LM.R_HIP);
  if (sVis < 0.32 || hVis < 0.32) return null;

  // Use average of both sides when both are reasonably visible
  const sY =
    sVis > 0.50 && v(lm, LM.L_SHOULDER) > 0.40 && v(lm, LM.R_SHOULDER) > 0.40
      ? (lm[LM.L_SHOULDER].y + lm[LM.R_SHOULDER].y) / 2
      : v(lm, LM.L_SHOULDER) >= v(lm, LM.R_SHOULDER)
        ? lm[LM.L_SHOULDER].y
        : lm[LM.R_SHOULDER].y;

  const hY =
    hVis > 0.50 && v(lm, LM.L_HIP) > 0.40 && v(lm, LM.R_HIP) > 0.40
      ? (lm[LM.L_HIP].y + lm[LM.R_HIP].y) / 2
      : v(lm, LM.L_HIP) >= v(lm, LM.R_HIP)
        ? lm[LM.L_HIP].y
        : lm[LM.R_HIP].y;

  return hY - sY;
}

// ── Posture scores (0–1) ──────────────────────────────────────────────────────

/** Returns 0–1: how upright the body is (standing exercises). */
function uprightScore(lm: NormalizedLandmarkList): number {
  const offset = verticalOffset(lm);
  if (offset === null) return 0;
  // 0 at offset ≤ UPRIGHT_MIN, 1.0 at offset ≥ UPRIGHT_FULL
  return Math.max(0, Math.min(1, (offset - UPRIGHT_MIN) / (UPRIGHT_FULL - UPRIGHT_MIN)));
}

/** Returns 0–1: how horizontal/prone the body is (floor exercises). */
function proneScore(lm: NormalizedLandmarkList): number {
  const sVis = bestVis(lm, LM.L_SHOULDER, LM.R_SHOULDER);
  const hVis = bestVis(lm, LM.L_HIP, LM.R_HIP);
  // Partial credit when hips/shoulders are hard to see (likely occluded in horizontal position)
  if (sVis < 0.28 || hVis < 0.28) return sVis > 0.25 ? 0.35 : 0;

  const offset = verticalOffset(lm);
  if (offset === null) return 0.30;
  // 1.0 at offset ≤ PRONE_FULL, 0 at offset ≥ PRONE_MAX + some headroom
  return Math.max(0, Math.min(1, (PRONE_MAX - offset) / (PRONE_MAX - PRONE_FULL)));
}

// ── Per-exercise confidence functions ────────────────────────────────────────
// Each returns 0–1. Combined score = posture * visibility.

const LOWER_BODY = [LM.L_HIP, LM.R_HIP, LM.L_KNEE, LM.R_KNEE] as const;
const UPPER_BODY = [LM.L_SHOULDER, LM.R_SHOULDER, LM.L_ELBOW, LM.R_ELBOW] as const;
const FULL_ARMS  = [LM.L_SHOULDER, LM.R_SHOULDER, LM.L_ELBOW, LM.R_ELBOW, LM.L_WRIST, LM.R_WRIST] as const;
const FULL_BODY  = [LM.L_SHOULDER, LM.R_SHOULDER, LM.L_HIP, LM.R_HIP, LM.L_ANKLE, LM.R_ANKLE] as const;

function squatConf(lm: NormalizedLandmarkList): number {
  return uprightScore(lm) * Math.min(1, avgVis(lm, LOWER_BODY) / 0.50);
}

function pushupConf(lm: NormalizedLandmarkList): number {
  return proneScore(lm) * Math.min(1, avgVis(lm, UPPER_BODY) / 0.45);
}

function lungeConf(lm: NormalizedLandmarkList): number {
  // Same posture signature as squats
  return squatConf(lm);
}

function jumpingJackConf(lm: NormalizedLandmarkList): number {
  return uprightScore(lm) * Math.min(1, avgVis(lm, FULL_BODY) / 0.48);
}

function plankConf(lm: NormalizedLandmarkList): number {
  // Same orientation as pushups — horizontal body
  return pushupConf(lm);
}

function mountainClimberConf(lm: NormalizedLandmarkList): number {
  // Prone + shoulders visible. Hips often occluded.
  const prone = proneScore(lm);
  const shoulders = Math.min(1, bestVis(lm, LM.L_SHOULDER, LM.R_SHOULDER) / 0.48);
  return prone * shoulders;
}

function situpConf(lm: NormalizedLandmarkList): number {
  // Sit-ups start lying down (offset ≈ 0) and rise to semi-upright (offset ≈ 0.15).
  // Accept everything up to "nearly fully upright" (offset 0.22).
  const hVis = avgVis(lm, [LM.L_HIP, LM.R_HIP]);
  if (hVis < 0.35) return 0;
  const offset = verticalOffset(lm);
  // Smoothly gate out if person is standing fully (offset > 0.22)
  const postureFit =
    offset === null ? 1.0
    : offset <= 0.22 ? 1.0
    : Math.max(0, 1 - (offset - 0.22) / 0.10);
  return Math.min(1, hVis / 0.50) * postureFit;
}

function shoulderPressConf(lm: NormalizedLandmarkList): number {
  return uprightScore(lm) * Math.min(1, avgVis(lm, UPPER_BODY) / 0.52);
}

function bicepCurlConf(lm: NormalizedLandmarkList): number {
  return uprightScore(lm) * Math.min(1, avgVis(lm, FULL_ARMS) / 0.48);
}

function burpeeConf(lm: NormalizedLandmarkList): number {
  // Burpees transition between upright and prone — accept both orientations.
  // Just require the lower body to be reasonably visible.
  return Math.min(1, avgVis(lm, LOWER_BODY) / 0.48);
}

// ── Confidence dispatcher ─────────────────────────────────────────────────────

export function computeExerciseConfidence(
  exercise: ExerciseType,
  lm: NormalizedLandmarkList,
): number {
  switch (exercise) {
    case "squats":            return squatConf(lm);
    case "pushups":           return pushupConf(lm);
    case "lunges":            return lungeConf(lm);
    case "jumping-jacks":     return jumpingJackConf(lm);
    case "plank":             return plankConf(lm);
    case "mountain-climbers": return mountainClimberConf(lm);
    case "situps":            return situpConf(lm);
    case "shoulder-press":    return shoulderPressConf(lm);
    case "bicep-curl":        return bicepCurlConf(lm);
    case "burpees":           return burpeeConf(lm);
  }
}

// ── Guidance messages ─────────────────────────────────────────────────────────

const GUIDANCE: Record<ExerciseType, { notReady: string; aligning: string }> = {
  "squats":            { notReady: "Stand upright facing the camera", aligning: "Almost ready…" },
  "pushups":           { notReady: "Get into push-up position (camera to your side)", aligning: "Detecting push-up position…" },
  "lunges":            { notReady: "Stand upright with full body in frame", aligning: "Almost ready…" },
  "jumping-jacks":     { notReady: "Stand upright with arms at your sides", aligning: "Almost ready…" },
  "plank":             { notReady: "Get into plank position (camera to your side)", aligning: "Detecting plank position…" },
  "mountain-climbers": { notReady: "Get into mountain climber starting position", aligning: "Detecting position…" },
  "situps":            { notReady: "Lie down with knees bent, camera overhead", aligning: "Almost ready…" },
  "shoulder-press":    { notReady: "Stand upright with shoulders in frame", aligning: "Almost ready…" },
  "bicep-curl":        { notReady: "Stand upright with full arms visible", aligning: "Almost ready…" },
  "burpees":           { notReady: "Stand upright in frame to begin", aligning: "Almost ready…" },
};

// ── ActivationGate ────────────────────────────────────────────────────────────

export interface GatingResult {
  /** 0–1 confidence that the user is in the correct posture for this exercise. */
  confidence: number;
  /** Whether the analyzer should receive frames and count reps. */
  isActivated: boolean;
  /** 0–1 progress toward activation. */
  activationProgress: number;
  /** Human-readable guidance shown on screen; null once fully activated. */
  guidance: string | null;
}

/**
 * Stateful gate that prevents rep counting until the user has held valid
 * exercise posture for STABLE_FRAMES_TO_ACTIVATE consecutive frames.
 * Once open, the gate stays open through brief visibility drops, closing only
 * after UNSTABLE_FRAMES_TO_DEACTIVATE consecutive low-confidence frames.
 */
export class ActivationGate {
  private exercise: ExerciseType;
  private stableCount = 0;
  private unstableCount = 0;
  private activated = false;

  constructor(exercise: ExerciseType) {
    this.exercise = exercise;
  }

  assess(lm: NormalizedLandmarkList): GatingResult {
    const confidence = computeExerciseConfidence(this.exercise, lm);

    if (confidence >= ACTIVATION_THRESHOLD) {
      this.stableCount = Math.min(this.stableCount + 1, STABLE_FRAMES_TO_ACTIVATE);
      this.unstableCount = 0;
    } else {
      this.unstableCount++;
      // Slowly decay stableCount so brief dips (mid-rep) don't kill progress
      if (this.unstableCount % 3 === 0) {
        this.stableCount = Math.max(0, this.stableCount - 1);
      }
      // Hard deactivate only after sustained low confidence
      if (
        this.activated &&
        confidence < DEACTIVATION_THRESHOLD &&
        this.unstableCount >= UNSTABLE_FRAMES_TO_DEACTIVATE
      ) {
        this.activated = false;
        this.stableCount = 0;
        this.unstableCount = 0;
      }
    }

    if (this.stableCount >= STABLE_FRAMES_TO_ACTIVATE) {
      this.activated = true;
    }

    const activationProgress = this.stableCount / STABLE_FRAMES_TO_ACTIVATE;
    const msgs = GUIDANCE[this.exercise];
    const guidance = this.activated
      ? null
      : activationProgress > 0.15
        ? msgs.aligning
        : msgs.notReady;

    return { confidence, isActivated: this.activated, activationProgress, guidance };
  }

  setExercise(exercise: ExerciseType): void {
    this.exercise = exercise;
    this.reset();
  }

  reset(): void {
    this.stableCount = 0;
    this.unstableCount = 0;
    this.activated = false;
  }
}
