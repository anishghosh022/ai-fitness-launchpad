import { calculateAngle } from "../angles";
import type { ExerciseState, FormFeedback, NormalizedLandmarkList, RepAnalyzer } from "../types";

const VIS = 0.5;
const DEBOUNCE = 2;

type Phase = "down" | "up";

/**
 * Detects overhead shoulder press reps.
 *
 * Tracks the shoulder → elbow → wrist angle (elbow angle):
 *   - Starting position (elbows bent):  < 90°
 *   - Fully extended overhead:          > 155°
 *
 * Rep counted when arms return to "down" after full extension.
 * Uses average of both arms when both are visible; single arm otherwise.
 * Flags asymmetric pressing if the two elbow angles differ by > 25°.
 */

/** Format visibility as a percentage string for console logs. */
function p(v: number | undefined): string {
  return `${Math.round((v ?? 0) * 100)}%`;
}

export class ShoulderPressAnalyzer implements RepAnalyzer {
  private reps = 0;
  private phase: Phase = "down";
  private emaScore = 85;
  private upFrames = 0;
  private downFrames = 0;

  update(lm: NormalizedLandmarkList): ExerciseState {
    const feedback: FormFeedback[] = [];

    const lShoulder = lm[11];
    const rShoulder = lm[12];
    const lElbow = lm[13];
    const rElbow = lm[14];
    const lWrist = lm[15];
    const rWrist = lm[16];

    const leftOk =
      (lShoulder.visibility ?? 0) > VIS &&
      (lElbow.visibility ?? 0) > VIS &&
      (lWrist.visibility ?? 0) > VIS;
    const rightOk =
      (rShoulder.visibility ?? 0) > VIS &&
      (rElbow.visibility ?? 0) > VIS &&
      (rWrist.visibility ?? 0) > VIS;

    // ── Visibility-fail path ──────────────────────────────────────────────────
    if (!leftOk && !rightOk) {
      const s = this.getState();
      return {
        ...s,
        debugInfo: {
          smoothedAngle: 0,
          rawAngle: 0,
          counter1: this.upFrames,
          counter2: this.downFrames,
          leftVisible: false,
          rightVisible: false,
          repBlockedReason: `visibility_fail | lSh=${p(lShoulder.visibility)} lEl=${p(lElbow.visibility)} lWr=${p(lWrist.visibility)} rSh=${p(rShoulder.visibility)} rEl=${p(rElbow.visibility)} rWr=${p(rWrist.visibility)}`,
          frameSkipped: true,
        },
      };
    }

    let elbowAngle: number;
    let lAngle = 0;
    let rAngle = 0;

    if (leftOk && rightOk) {
      lAngle = calculateAngle(lShoulder, lElbow, lWrist);
      rAngle = calculateAngle(rShoulder, rElbow, rWrist);
      elbowAngle = (lAngle + rAngle) / 2;
    } else if (leftOk) {
      lAngle = calculateAngle(lShoulder, lElbow, lWrist);
      elbowAngle = lAngle;
    } else {
      rAngle = calculateAngle(rShoulder, rElbow, rWrist);
      elbowAngle = rAngle;
    }

    let repBlockedReason: string | null = null;
    let repCountedThisFrame = false;
    const prevPhase = this.phase;

    if (elbowAngle > 155) {
      // Arms fully extended overhead
      this.upFrames++;
      this.downFrames = 0;
      if (this.upFrames >= DEBOUNCE) {
        this.phase = "up";
      } else {
        repBlockedReason = `need_up_debounce: ${this.upFrames}/${DEBOUNCE} frames >155°`;
      }
    } else if (elbowAngle < 90) {
      // Arms bent — starting position
      this.downFrames++;
      this.upFrames = 0;
      if (this.downFrames >= DEBOUNCE && this.phase === "up") {
        this.reps++;
        this.phase = "down";
        this.downFrames = 0;
        repCountedThisFrame = true;
      } else if (this.downFrames < DEBOUNCE) {
        repBlockedReason = `need_down_debounce: ${this.downFrames}/${DEBOUNCE} frames <90°`;
      } else {
        repBlockedReason = `phase_not_up: phase="${this.phase}" (never hit >155° threshold)`;
      }
    } else {
      this.upFrames = 0;
      this.downFrames = 0;
      repBlockedReason = `mid_zone: ${Math.round(elbowAngle)}° (need <90° or >155°)`;
    }

    if (prevPhase !== this.phase) {
      console.log(
        `[ShoulderPress] PHASE ${prevPhase} → ${this.phase} | angle=${Math.round(elbowAngle)}° reps=${this.reps}`,
      );
    }
    if (repCountedThisFrame) {
      console.log(`[ShoulderPress] ✓ REP #${this.reps} | angle=${Math.round(elbowAngle)}°`);
    }

    let frameScore = 100;

    // Partial extension check
    if (this.phase === "up" && elbowAngle < 145) {
      feedback.push({
        message: "Extend arms fully overhead — lock out at the top",
        severity: "warning",
      });
      frameScore -= 10;
    }

    // Symmetry check when both arms visible
    if (leftOk && rightOk) {
      const asymmetry = Math.abs(lAngle - rAngle);
      if (asymmetry > 25) {
        feedback.push({
          message: "Keep both arms moving together — press symmetrically",
          severity: "warning",
        });
        frameScore -= 15;
      }
    }

    this.emaScore = 0.8 * this.emaScore + 0.2 * frameScore;

    return {
      reps: this.reps,
      formScore: Math.round(Math.max(0, Math.min(100, this.emaScore))),
      feedback,
      phase: this.phase,
      debugInfo: {
        smoothedAngle: Math.round(elbowAngle * 10) / 10,
        rawAngle: Math.round(elbowAngle * 10) / 10,
        counter1: this.upFrames,
        counter2: this.downFrames,
        leftVisible: leftOk,
        rightVisible: rightOk,
        repBlockedReason: repCountedThisFrame ? null : repBlockedReason,
        frameSkipped: false,
      },
    };
  }

  reset() {
    this.reps = 0;
    this.phase = "down";
    this.emaScore = 85;
    this.upFrames = 0;
    this.downFrames = 0;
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
