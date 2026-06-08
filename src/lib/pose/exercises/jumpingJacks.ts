import { distance2D } from "../angles";
import type { ExerciseState, FormFeedback, NormalizedLandmarkList, RepAnalyzer } from "../types";

const VIS = 0.5;
const DEBOUNCE = 2;

type Phase = "closed" | "open";

export class JumpingJackAnalyzer implements RepAnalyzer {
  private reps = 0;
  private phase: Phase = "closed";
  private emaScore = 85;
  private openFrames = 0;
  private closedFrames = 0;

  update(lm: NormalizedLandmarkList): ExerciseState {
    const feedback: FormFeedback[] = [];

    const lShoulder = lm[11],
      rShoulder = lm[12];
    const lWrist = lm[15],
      rWrist = lm[16];
    const lHip = lm[23],
      rHip = lm[24];
    const lAnkle = lm[27],
      rAnkle = lm[28];

    const armsOk =
      (lShoulder.visibility ?? 0) > VIS &&
      (rShoulder.visibility ?? 0) > VIS &&
      (lWrist.visibility ?? 0) > VIS &&
      (rWrist.visibility ?? 0) > VIS;

    const legsOk =
      (lHip.visibility ?? 0) > VIS &&
      (rHip.visibility ?? 0) > VIS &&
      (lAnkle.visibility ?? 0) > VIS &&
      (rAnkle.visibility ?? 0) > VIS;

    if (!armsOk && !legsOk) {
      const s = this.getState();
      return {
        ...s,
        debugInfo: {
          smoothedAngle: 0,
          rawAngle: 0,
          counter1: this.openFrames,
          counter2: this.closedFrames,
          leftVisible: false, // arms for jumping jacks
          rightVisible: false, // legs for jumping jacks
          repBlockedReason: `visibility_fail`,
          frameSkipped: true,
        },
      };
    }

    // Arms: wrists above shoulders = open (y decreases upward in normalised coords)
    const armsOpen = armsOk && lWrist.y < lShoulder.y && rWrist.y < rShoulder.y;
    const armsClosed = armsOk && lWrist.y > lShoulder.y + 0.05 && rWrist.y > rShoulder.y + 0.05;

    // Legs: ankle separation > 1.6× hip width = open
    const ankleSpread = legsOk ? distance2D(lAnkle, rAnkle) : 0;
    const hipWidth = legsOk ? distance2D(lHip, rHip) : 1;
    const legsOpen = legsOk && ankleSpread > hipWidth * 1.6;
    const legsClosed = legsOk && ankleSpread < hipWidth * 0.8;

    // Prefer arm signal when visible; fall back to legs
    const isOpen = armsOk ? armsOpen : legsOpen;
    const isClosed = armsOk ? armsClosed : legsClosed;

    let repBlockedReason: string | null = null;
    let repCountedThisFrame = false;

    // Debounced state transitions — require consecutive matching frames
    if (isOpen && !isClosed) {
      this.openFrames++;
      this.closedFrames = 0;
      if (this.openFrames >= DEBOUNCE && this.phase === "closed") {
        this.phase = "open";
        this.openFrames = 0;
      } else if (this.openFrames < DEBOUNCE) {
        repBlockedReason = `need_open_debounce: ${this.openFrames}/${DEBOUNCE} frames`;
      } else {
        repBlockedReason = `phase_not_closed: phase="${this.phase}"`;
      }
    } else if (isClosed && !isOpen) {
      this.closedFrames++;
      this.openFrames = 0;
      if (this.closedFrames >= DEBOUNCE && this.phase === "open") {
        this.reps++;
        this.phase = "closed";
        this.closedFrames = 0;
        repCountedThisFrame = true;
      } else if (this.closedFrames < DEBOUNCE) {
        repBlockedReason = `need_closed_debounce: ${this.closedFrames}/${DEBOUNCE} frames`;
      } else {
        repBlockedReason = `phase_not_open: phase="${this.phase}"`;
      }
    } else {
      // Ambiguous — don't accumulate either counter
      this.openFrames = 0;
      this.closedFrames = 0;
      repBlockedReason = `ambiguous: armsOpen=${armsOpen} armsClosed=${armsClosed} legsOpen=${legsOpen} legsClosed=${legsClosed}`;
    }

    let frameScore = 100;

    if (this.phase === "open") {
      if (armsOk && !(lWrist.y < lShoulder.y - 0.05 && rWrist.y < rShoulder.y - 0.05)) {
        feedback.push({ message: "Raise your arms fully overhead", severity: "warning" });
        frameScore -= 15;
      }
      if (legsOk && ankleSpread < hipWidth * 1.4) {
        feedback.push({ message: "Spread your legs wider", severity: "warning" });
        frameScore -= 15;
      }
    }

    this.emaScore = 0.8 * this.emaScore + 0.2 * frameScore;

    // Use ankle spread ratio as the "angle" metric in the debug panel
    const spreadRatio = legsOk ? Math.round((ankleSpread / hipWidth) * 100) / 100 : 0;

    return {
      reps: this.reps,
      formScore: Math.round(Math.max(0, Math.min(100, this.emaScore))),
      feedback,
      phase: this.phase,
      debugInfo: {
        smoothedAngle: spreadRatio,
        rawAngle: spreadRatio,
        counter1: this.openFrames,
        counter2: this.closedFrames,
        leftVisible: armsOk, // "left" = arms chain for jumping jacks
        rightVisible: legsOk, // "right" = legs chain for jumping jacks
        repBlockedReason: repCountedThisFrame ? null : repBlockedReason,
        frameSkipped: false,
      },
    };
  }

  reset() {
    this.reps = 0;
    this.phase = "closed";
    this.emaScore = 85;
    this.openFrames = 0;
    this.closedFrames = 0;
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
