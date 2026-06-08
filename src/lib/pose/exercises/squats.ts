import { calculateAngle } from "../angles";
import type { ExerciseState, FormFeedback, NormalizedLandmarkList, RepAnalyzer } from "../types";

const VIS = 0.5;
// 2 consecutive frames required per zone — blocks single-frame noise, stays responsive
const DEBOUNCE = 2;

type Phase = "up" | "down";

export class SquatAnalyzer implements RepAnalyzer {
  private reps = 0;
  private phase: Phase = "up";
  private emaScore = 85;
  private downFrames = 0;
  private upFrames = 0;

  update(lm: NormalizedLandmarkList): ExerciseState {
    const feedback: FormFeedback[] = [];

    const lHip = lm[23],
      lKnee = lm[25],
      lAnkle = lm[27];
    const rHip = lm[24],
      rKnee = lm[26],
      rAnkle = lm[28];
    const lShoulder = lm[11],
      rShoulder = lm[12];

    const leftOk =
      (lHip.visibility ?? 0) > VIS &&
      (lKnee.visibility ?? 0) > VIS &&
      (lAnkle.visibility ?? 0) > VIS;
    const rightOk =
      (rHip.visibility ?? 0) > VIS &&
      (rKnee.visibility ?? 0) > VIS &&
      (rAnkle.visibility ?? 0) > VIS;

    // ── Visibility-fail path — return debug info so panel doesn't freeze ───────
    if (!leftOk && !rightOk) {
      console.log(
        `[Squat] FRAME SKIP — visibility fail` +
          ` | L_hip=${p(lHip.visibility)} L_knee=${p(lKnee.visibility)} L_ankle=${p(lAnkle.visibility)}` +
          ` | R_hip=${p(rHip.visibility)} R_knee=${p(rKnee.visibility)} R_ankle=${p(rAnkle.visibility)}`,
      );
      const s = this.getState();
      return {
        ...s,
        debugInfo: {
          smoothedAngle: 0,
          rawAngle: 0,
          counter1: this.downFrames,
          counter2: this.upFrames,
          leftVisible: false,
          rightVisible: false,
          repBlockedReason: `visibility_fail | L_hip=${p(lHip.visibility)} L_knee=${p(lKnee.visibility)} L_ankle=${p(lAnkle.visibility)} R_hip=${p(rHip.visibility)} R_knee=${p(rKnee.visibility)} R_ankle=${p(rAnkle.visibility)}`,
          frameSkipped: true,
        },
      };
    }

    let rawAngle: number;
    if (leftOk && rightOk) {
      rawAngle = (calculateAngle(lHip, lKnee, lAnkle) + calculateAngle(rHip, rKnee, rAnkle)) / 2;
    } else if (leftOk) {
      rawAngle = calculateAngle(lHip, lKnee, lAnkle);
    } else {
      rawAngle = calculateAngle(rHip, rKnee, rAnkle);
    }

    // AngleBuffer removed — use EMA-smoothed landmark angle directly (no triple-smoothing)
    const kneeAngle = rawAngle;

    // ── State machine with rep-block diagnosis ────────────────────────────────
    let repBlockedReason: string | null = null;
    let repCountedThisFrame = false;
    const prevPhase = this.phase;

    // State machine: middle zone (90–160°) resets both counters so partial reps never count
    if (kneeAngle < 90) {
      this.downFrames++;
      this.upFrames = 0;
      if (this.downFrames >= DEBOUNCE) {
        this.phase = "down";
      } else {
        repBlockedReason = `need_down_debounce: ${this.downFrames}/${DEBOUNCE} frames <90°`;
      }
    } else if (kneeAngle > 160) {
      this.upFrames++;
      this.downFrames = 0;
      if (this.upFrames >= DEBOUNCE && this.phase === "down") {
        this.reps++;
        this.phase = "up";
        this.upFrames = 0;
        repCountedThisFrame = true;
      } else if (this.upFrames < DEBOUNCE) {
        repBlockedReason = `need_up_debounce: ${this.upFrames}/${DEBOUNCE} frames >160°`;
      } else {
        // upFrames >= DEBOUNCE but phase !== "down" — never reached bottom
        repBlockedReason = `phase_not_down: phase="${this.phase}" (never hit <90° threshold)`;
      }
    } else {
      this.downFrames = 0;
      this.upFrames = 0;
      repBlockedReason = `mid_zone: ${Math.round(kneeAngle)}° (need <90° or >160°)`;
    }

    // ── Console logging: transitions + rep counts only (not every frame) ─────
    if (prevPhase !== this.phase) {
      console.log(
        `[Squat] PHASE ${prevPhase} → ${this.phase}` +
          ` | angle=${Math.round(kneeAngle)}° reps=${this.reps}`,
      );
    }
    if (repCountedThisFrame) {
      console.log(`[Squat] ✓ REP #${this.reps} | angle=${Math.round(kneeAngle)}°`);
    }

    let frameScore = 100;

    // Depth check while in bottom position
    if (this.phase === "down" && kneeAngle > 105) {
      feedback.push({ message: "Go deeper — aim for 90° knee bend", severity: "warning" });
      frameScore -= 15;
    }

    // Knee cave check
    if (leftOk && rightOk && this.phase === "down") {
      if (lKnee.x < lAnkle.x - 0.05 || rKnee.x > rAnkle.x + 0.05) {
        feedback.push({
          message: "Keep knees over toes — don't let them cave in",
          severity: "error",
        });
        frameScore -= 25;
      }
    }

    // Back straightness via hip-shoulder alignment when standing
    const lShOk = (lShoulder.visibility ?? 0) > VIS;
    const rShOk = (rShoulder.visibility ?? 0) > VIS;
    if (this.phase === "up") {
      let hipAngle = 180;
      if (leftOk && lShOk) hipAngle = calculateAngle(lShoulder, lHip, lKnee);
      else if (rightOk && rShOk) hipAngle = calculateAngle(rShoulder, rHip, rKnee);
      if (hipAngle < 155) {
        feedback.push({ message: "Stand tall — chest up, back straight", severity: "warning" });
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
        rawAngle: Math.round(kneeAngle * 10) / 10, // same as smoothedAngle — AngleBuffer removed
        counter1: this.downFrames,
        counter2: this.upFrames,
        leftVisible: leftOk,
        rightVisible: rightOk,
        repBlockedReason: repCountedThisFrame ? null : repBlockedReason,
        frameSkipped: false,
      },
    };
  }

  reset() {
    this.reps = 0;
    this.phase = "up";
    this.emaScore = 85;
    this.downFrames = 0;
    this.upFrames = 0;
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

/** Format visibility as a percentage string for console logs. */
function p(v: number | undefined): string {
  return `${Math.round((v ?? 0) * 100)}%`;
}
