import { calculateAngle } from "../angles";
import type { ExerciseState, FormFeedback, NormalizedLandmarkList, RepAnalyzer } from "../types";

const VIS = 0.5;
const DEBOUNCE = 2;

type Phase = "standing" | "lunging";

export class LungeAnalyzer implements RepAnalyzer {
  private reps = 0;
  private phase: Phase = "standing";
  private emaScore = 85;
  private lungeFrames = 0;
  private standFrames = 0;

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

    if (!leftOk && !rightOk) {
      const s = this.getState();
      return {
        ...s,
        debugInfo: {
          smoothedAngle: 0,
          rawAngle: 0,
          counter1: this.lungeFrames,
          counter2: this.standFrames,
          leftVisible: false,
          rightVisible: false,
          repBlockedReason: `visibility_fail`,
          frameSkipped: true,
        },
      };
    }

    // Track the more-bent leg as the front leg
    let rawAngle: number;
    let frontKnee = lKnee,
      frontAnkle = lAnkle;

    if (leftOk && rightOk) {
      const lAngle = calculateAngle(lHip, lKnee, lAnkle);
      const rAngle = calculateAngle(rHip, rKnee, rAnkle);
      if (lAngle <= rAngle) {
        rawAngle = lAngle;
        frontKnee = lKnee;
        frontAnkle = lAnkle;
      } else {
        rawAngle = rAngle;
        frontKnee = rKnee;
        frontAnkle = rAnkle;
      }
    } else if (leftOk) {
      rawAngle = calculateAngle(lHip, lKnee, lAnkle);
    } else {
      rawAngle = calculateAngle(rHip, rKnee, rAnkle);
      frontKnee = rKnee;
      frontAnkle = rAnkle;
    }

    // AngleBuffer removed — use EMA-smoothed landmark angle directly (no triple-smoothing)
    const frontKneeAngle = rawAngle;

    let repBlockedReason: string | null = null;
    let repCountedThisFrame = false;

    // Middle zone (100–155°) resets both counters — partial reps never count
    if (frontKneeAngle < 100) {
      this.lungeFrames++;
      this.standFrames = 0;
      if (this.lungeFrames >= DEBOUNCE) {
        this.phase = "lunging";
      } else {
        repBlockedReason = `need_lunge_debounce: ${this.lungeFrames}/${DEBOUNCE} frames <100°`;
      }
    } else if (frontKneeAngle > 155) {
      this.standFrames++;
      this.lungeFrames = 0;
      if (this.standFrames >= DEBOUNCE && this.phase === "lunging") {
        this.reps++;
        this.phase = "standing";
        this.standFrames = 0;
        repCountedThisFrame = true;
      } else if (this.standFrames < DEBOUNCE) {
        repBlockedReason = `need_stand_debounce: ${this.standFrames}/${DEBOUNCE} frames >155°`;
      } else {
        repBlockedReason = `phase_not_lunging: phase="${this.phase}"`;
      }
    } else {
      this.lungeFrames = 0;
      this.standFrames = 0;
      repBlockedReason = `mid_zone: ${Math.round(frontKneeAngle)}° (need <100° or >155°)`;
    }

    let frameScore = 100;

    if (this.phase === "lunging") {
      // Front knee should not travel far past the ankle
      if (Math.abs(frontKnee.x - frontAnkle.x) > 0.07) {
        feedback.push({ message: "Keep front knee over ankle — not past toes", severity: "error" });
        frameScore -= 20;
      }

      // Depth check
      if (frontKneeAngle > 125) {
        feedback.push({ message: "Lunge deeper — aim for 90° front knee", severity: "warning" });
        frameScore -= 10;
      }

      // Torso upright
      const lShOk = (lShoulder.visibility ?? 0) > VIS;
      const rShOk = (rShoulder.visibility ?? 0) > VIS;
      if (lShOk && rShOk) {
        const shoulderMidX = (lShoulder.x + rShoulder.x) / 2;
        const hipMidX = (lHip.x + rHip.x) / 2;
        if (Math.abs(shoulderMidX - hipMidX) > 0.08) {
          feedback.push({ message: "Keep your torso upright", severity: "warning" });
          frameScore -= 15;
        }
      }
    }

    this.emaScore = 0.8 * this.emaScore + 0.2 * frameScore;

    return {
      reps: this.reps,
      formScore: Math.round(Math.max(0, Math.min(100, this.emaScore))),
      feedback,
      phase: this.phase,
      debugInfo: {
        smoothedAngle: Math.round(frontKneeAngle * 10) / 10,
        rawAngle: Math.round(frontKneeAngle * 10) / 10, // same as smoothedAngle — AngleBuffer removed
        counter1: this.lungeFrames,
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
    this.lungeFrames = 0;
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
