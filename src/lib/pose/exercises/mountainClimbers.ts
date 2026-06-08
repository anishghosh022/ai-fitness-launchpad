import { calculateAngle } from "../angles";
import type { ExerciseState, FormFeedback, NormalizedLandmarkList, RepAnalyzer } from "../types";

const VIS = 0.5;
// 2 consecutive frames required per zone — consistent with all other analyzers
const DEBOUNCE = 2;

type LegPhase = "extended" | "driven";

/**
 * Detects mountain climber reps from a side-view camera.
 *
 * Uses the shoulder → hip → knee angle at the hip:
 *   - Leg extended behind body:  angle ≈ 140–170°
 *   - Knee driven toward chest:  angle ≈ 20–60°
 *
 * Each leg is tracked independently. A complete drive+extend cycle on either
 * leg counts as 1 rep. The SpikeFilter's 2-frame escape hatch in usePoseDetection
 * already handles the fast alternating movement without freezing.
 */
export class MountainClimberAnalyzer implements RepAnalyzer {
  private reps = 0;
  private leftPhase: LegPhase = "extended";
  private rightPhase: LegPhase = "extended";
  private emaScore = 85;
  private leftDrivenFrames = 0;
  private leftExtendedFrames = 0;
  private rightDrivenFrames = 0;
  private rightExtendedFrames = 0;
  private lastAngle = 170;

  update(lm: NormalizedLandmarkList): ExerciseState {
    const feedback: FormFeedback[] = [];

    const lShoulder = lm[11];
    const rShoulder = lm[12];
    const lHip = lm[23];
    const rHip = lm[24];
    const lKnee = lm[25];
    const rKnee = lm[26];

    const leftOk =
      (lShoulder.visibility ?? 0) > VIS &&
      (lHip.visibility ?? 0) > VIS &&
      (lKnee.visibility ?? 0) > VIS;
    const rightOk =
      (rShoulder.visibility ?? 0) > VIS &&
      (rHip.visibility ?? 0) > VIS &&
      (rKnee.visibility ?? 0) > VIS;

    // ── Visibility-fail path ──────────────────────────────────────────────────
    if (!leftOk && !rightOk) {
      const s = this.getState();
      return {
        ...s,
        debugInfo: {
          smoothedAngle: this.lastAngle,
          rawAngle: this.lastAngle,
          counter1: this.leftDrivenFrames,
          counter2: this.rightDrivenFrames,
          leftVisible: false,
          rightVisible: false,
          repBlockedReason: "visibility_fail: neither side chain visible",
          frameSkipped: true,
        },
      };
    }

    let repBlockedReason: string | null = null;
    const frameScore = 100; // form feedback limited to posture (see below)

    // ── Left leg state machine ────────────────────────────────────────────────
    if (leftOk) {
      const lAngle = calculateAngle(lShoulder, lHip, lKnee);
      this.lastAngle = Math.round(lAngle * 10) / 10;

      if (lAngle < 60) {
        // Knee driven toward chest
        this.leftDrivenFrames++;
        this.leftExtendedFrames = 0;
        if (this.leftDrivenFrames >= DEBOUNCE) {
          this.leftPhase = "driven";
        } else {
          repBlockedReason = `L_need_driven_debounce: ${this.leftDrivenFrames}/${DEBOUNCE}`;
        }
      } else if (lAngle > 140) {
        // Leg extended
        this.leftExtendedFrames++;
        this.leftDrivenFrames = 0;
        if (this.leftExtendedFrames >= DEBOUNCE && this.leftPhase === "driven") {
          this.reps++;
          this.leftPhase = "extended";
          this.leftExtendedFrames = 0;
          console.log(`[MtnClimber] ✓ LEFT REP #${this.reps} | angle=${Math.round(lAngle)}°`);
        } else if (this.leftExtendedFrames < DEBOUNCE) {
          repBlockedReason = `L_need_extend_debounce: ${this.leftExtendedFrames}/${DEBOUNCE}`;
        } else {
          repBlockedReason = `L_phase_not_driven (phase=${this.leftPhase})`;
        }
      } else {
        this.leftDrivenFrames = 0;
        this.leftExtendedFrames = 0;
        repBlockedReason = `L_mid_zone: ${Math.round(lAngle)}° (need <60° or >140°)`;
      }
    }

    // ── Right leg state machine ───────────────────────────────────────────────
    if (rightOk) {
      const rAngle = calculateAngle(rShoulder, rHip, rKnee);
      if (!leftOk) this.lastAngle = Math.round(rAngle * 10) / 10;

      if (rAngle < 60) {
        this.rightDrivenFrames++;
        this.rightExtendedFrames = 0;
        if (this.rightDrivenFrames >= DEBOUNCE) {
          this.rightPhase = "driven";
        } else if (!repBlockedReason) {
          repBlockedReason = `R_need_driven_debounce: ${this.rightDrivenFrames}/${DEBOUNCE}`;
        }
      } else if (rAngle > 140) {
        this.rightExtendedFrames++;
        this.rightDrivenFrames = 0;
        if (this.rightExtendedFrames >= DEBOUNCE && this.rightPhase === "driven") {
          this.reps++;
          this.rightPhase = "extended";
          this.rightExtendedFrames = 0;
          console.log(`[MtnClimber] ✓ RIGHT REP #${this.reps} | angle=${Math.round(rAngle)}°`);
        } else if (this.rightExtendedFrames < DEBOUNCE && !repBlockedReason) {
          repBlockedReason = `R_need_extend_debounce: ${this.rightExtendedFrames}/${DEBOUNCE}`;
        } else if (!repBlockedReason) {
          repBlockedReason = `R_phase_not_driven (phase=${this.rightPhase})`;
        }
      } else {
        this.rightDrivenFrames = 0;
        this.rightExtendedFrames = 0;
        if (!repBlockedReason)
          repBlockedReason = `R_mid_zone: ${Math.round(rAngle)}° (need <60° or >140°)`;
      }
    }

    this.emaScore = 0.8 * this.emaScore + 0.2 * frameScore;

    // Simplified phase string: which leg is currently driven (for debug panel)
    const phase =
      this.leftPhase === "driven" && this.rightPhase === "driven"
        ? "both_driven"
        : this.leftPhase === "driven"
          ? "L:driven"
          : this.rightPhase === "driven"
            ? "R:driven"
            : "extending";

    return {
      reps: this.reps,
      formScore: Math.round(Math.max(0, Math.min(100, this.emaScore))),
      feedback,
      phase,
      debugInfo: {
        smoothedAngle: this.lastAngle,
        rawAngle: this.lastAngle,
        counter1: this.leftDrivenFrames,
        counter2: this.rightDrivenFrames,
        leftVisible: leftOk,
        rightVisible: rightOk,
        repBlockedReason,
        frameSkipped: false,
      },
    };
  }

  reset() {
    this.reps = 0;
    this.leftPhase = "extended";
    this.rightPhase = "extended";
    this.emaScore = 85;
    this.leftDrivenFrames = 0;
    this.leftExtendedFrames = 0;
    this.rightDrivenFrames = 0;
    this.rightExtendedFrames = 0;
    this.lastAngle = 170;
  }

  getState(): ExerciseState {
    const phase =
      this.leftPhase === "driven"
        ? "L:driven"
        : this.rightPhase === "driven"
          ? "R:driven"
          : "extending";
    return {
      reps: this.reps,
      formScore: Math.round(this.emaScore),
      feedback: [],
      phase,
    };
  }
}
