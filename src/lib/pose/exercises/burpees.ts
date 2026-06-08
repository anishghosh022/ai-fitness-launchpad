import { calculateAngle } from "../angles";
import type { ExerciseState, FormFeedback, NormalizedLandmarkList, RepAnalyzer } from "../types";

const VIS = 0.5;
const DEBOUNCE = 2;

// Knee angle thresholds:
//   SQUAT_THRESH: must go below 100° to confirm the squat/reach phase
//   STAND_THRESH: must return above 155° to confirm standing (rep counted)
// Mid-zone (100–155°) resets both counters — partial reps never count.
//
// Plank phase: when the person goes horizontal, MediaPipe loses visibility.
// The visibility-fail path fires and *preserves* the "squat" phase so the
// state machine resumes correctly when they return upright.
const SQUAT_THRESH = 100;
const STAND_THRESH = 155;

type Phase = "standing" | "squat";

export class BurpeeAnalyzer implements RepAnalyzer {
  private reps = 0;
  private phase: Phase = "standing";
  private emaScore = 85;
  private squatFrames = 0;
  private standFrames = 0;

  update(lm: NormalizedLandmarkList): ExerciseState {
    const feedback: FormFeedback[] = [];

    const lShoulder = lm[11];
    const rShoulder = lm[12];
    const lHip = lm[23];
    const rHip = lm[24];
    const lKnee = lm[25];
    const rKnee = lm[26];
    const lAnkle = lm[27];
    const rAnkle = lm[28];

    const leftOk =
      (lHip.visibility ?? 0) > VIS &&
      (lKnee.visibility ?? 0) > VIS &&
      (lAnkle.visibility ?? 0) > VIS;
    const rightOk =
      (rHip.visibility ?? 0) > VIS &&
      (rKnee.visibility ?? 0) > VIS &&
      (rAnkle.visibility ?? 0) > VIS;

    // ── Visibility-fail path ───────────────────────────────────────────────────
    // Phase is intentionally preserved — the person may be in the plank
    // position (horizontal, low MediaPipe confidence). State resumes on return.
    if (!leftOk && !rightOk) {
      const s = this.getState();
      return {
        ...s,
        debugInfo: {
          smoothedAngle: 0,
          rawAngle: 0,
          counter1: this.squatFrames,
          counter2: this.standFrames,
          leftVisible: false,
          rightVisible: false,
          repBlockedReason: `visibility_fail | L_hip=${p(lHip.visibility)} L_knee=${p(lKnee.visibility)} L_ankle=${p(lAnkle.visibility)} R_hip=${p(rHip.visibility)} R_knee=${p(rKnee.visibility)} R_ankle=${p(rAnkle.visibility)}`,
          frameSkipped: true,
        },
      };
    }

    // ── Primary signal: bilateral knee angle (hip → knee → ankle) ─────────────
    let rawAngle: number;
    if (leftOk && rightOk) {
      rawAngle = (calculateAngle(lHip, lKnee, lAnkle) + calculateAngle(rHip, rKnee, rAnkle)) / 2;
    } else if (leftOk) {
      rawAngle = calculateAngle(lHip, lKnee, lAnkle);
    } else {
      rawAngle = calculateAngle(rHip, rKnee, rAnkle);
    }

    const kneeAngle = rawAngle;

    // ── State machine ──────────────────────────────────────────────────────────
    let repBlockedReason: string | null = null;
    let repCountedThisFrame = false;
    const prevPhase = this.phase;

    if (kneeAngle < SQUAT_THRESH) {
      this.squatFrames++;
      this.standFrames = 0;
      if (this.squatFrames >= DEBOUNCE) {
        this.phase = "squat";
      } else {
        repBlockedReason = `need_squat_debounce: ${this.squatFrames}/${DEBOUNCE} frames <${SQUAT_THRESH}°`;
      }
    } else if (kneeAngle > STAND_THRESH) {
      this.standFrames++;
      this.squatFrames = 0;
      if (this.standFrames >= DEBOUNCE && this.phase === "squat") {
        this.reps++;
        this.phase = "standing";
        this.standFrames = 0;
        repCountedThisFrame = true;
      } else if (this.standFrames < DEBOUNCE) {
        repBlockedReason = `need_stand_debounce: ${this.standFrames}/${DEBOUNCE} frames >${STAND_THRESH}°`;
      } else {
        repBlockedReason = `phase_not_squat: phase="${this.phase}" (never confirmed squat)`;
      }
    } else {
      this.squatFrames = 0;
      this.standFrames = 0;
      repBlockedReason = `mid_zone: ${Math.round(kneeAngle)}° (need <${SQUAT_THRESH}° or >${STAND_THRESH}°)`;
    }

    if (prevPhase !== this.phase) {
      console.log(
        `[Burpee] PHASE ${prevPhase} → ${this.phase}` +
          ` | angle=${Math.round(kneeAngle)}° reps=${this.reps}`,
      );
    }
    if (repCountedThisFrame) {
      console.log(`[Burpee] ✓ REP #${this.reps} | angle=${Math.round(kneeAngle)}°`);
    }

    // ── Form scoring ───────────────────────────────────────────────────────────
    let frameScore = 100;

    // Shallow squat: knee doesn't bend deeply enough to reach the floor
    if (this.phase === "squat" && kneeAngle > 110) {
      feedback.push({
        message: "Squat lower — get your hands flat on the floor",
        severity: "warning",
      });
      frameScore -= 15;
    }

    // Knee cave during squat phase
    if (leftOk && rightOk && this.phase === "squat") {
      if (lKnee.x < lAnkle.x - 0.05 || rKnee.x > rAnkle.x + 0.05) {
        feedback.push({
          message: "Drive knees outward — keep them over your toes",
          severity: "error",
        });
        frameScore -= 25;
      }
    }

    // Hip extension during standing phase — ensure full lockout, not bent forward
    const lShOk = (lShoulder.visibility ?? 0) > VIS;
    const rShOk = (rShoulder.visibility ?? 0) > VIS;
    if (this.phase === "standing") {
      let hipAngle = 180;
      if (leftOk && lShOk) hipAngle = calculateAngle(lShoulder, lHip, lKnee);
      else if (rightOk && rShOk) hipAngle = calculateAngle(rShoulder, rHip, rKnee);
      if (hipAngle < 150) {
        feedback.push({
          message: "Fully extend — stand tall and lock out your hips",
          severity: "warning",
        });
        frameScore -= 10;
      }
    }

    this.emaScore = 0.8 * this.emaScore + 0.2 * frameScore;

    return {
      reps: this.reps,
      formScore: Math.round(Math.max(0, Math.min(100, this.emaScore))),
      feedback,
      phase: this.phase,
      debugInfo: {
        smoothedAngle: Math.round(kneeAngle * 10) / 10,
        rawAngle: Math.round(kneeAngle * 10) / 10,
        counter1: this.squatFrames,
        counter2: this.standFrames,
        leftVisible: leftOk,
        rightVisible: rightOk,
        repBlockedReason: repCountedThisFrame ? null : repBlockedReason,
        frameSkipped: false,
      },
    };
  }

  reset() {
    this.reps = 0;
    this.phase = "standing";
    this.emaScore = 85;
    this.squatFrames = 0;
    this.standFrames = 0;
  }

  getState(): ExerciseState {
    return {
      reps: this.reps,
      formScore: Math.round(this.emaScore),
      feedback: [],
      phase: this.phase,
    };
  }
}

function p(v: number | undefined): string {
  return `${Math.round((v ?? 0) * 100)}%`;
}
