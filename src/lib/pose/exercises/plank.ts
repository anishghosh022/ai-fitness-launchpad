import { calculateAngle } from "../angles";
import type { ExerciseState, FormFeedback, NormalizedLandmarkList, RepAnalyzer } from "../types";

const VIS = 0.5;
// 6 consecutive bad frames (~0.2 s at 30 fps) before posture is marked "broken"
const BREAK_DEBOUNCE = 6;
// Approximate frame rate for converting goodFrames → hold seconds
const ASSUMED_FPS = 30;

type Phase = "holding" | "broken";

/** Format visibility as a percentage string for console logs. */
function p(v: number | undefined): string {
  return `${Math.round((v ?? 0) * 100)}%`;
}

export class PlankAnalyzer implements RepAnalyzer {
  private reps = 0; // encodes hold seconds (goodFrames ÷ ASSUMED_FPS)
  private phase: Phase = "broken";
  private emaScore = 85;
  private goodFrames = 0;
  private badFrameCount = 0;

  update(lm: NormalizedLandmarkList): ExerciseState {
    const feedback: FormFeedback[] = [];

    const lShoulder = lm[11];
    const rShoulder = lm[12];
    const lHip = lm[23];
    const rHip = lm[24];
    const lAnkle = lm[27];
    const rAnkle = lm[28];

    const lShOk = (lShoulder.visibility ?? 0) > VIS;
    const rShOk = (rShoulder.visibility ?? 0) > VIS;
    const lHipOk = (lHip.visibility ?? 0) > VIS;
    const rHipOk = (rHip.visibility ?? 0) > VIS;
    const lAnkOk = (lAnkle.visibility ?? 0) > VIS;
    const rAnkOk = (rAnkle.visibility ?? 0) > VIS;

    const shouldersOk = lShOk || rShOk;
    const hipsOk = lHipOk || rHipOk;

    // ── Visibility-fail path ──────────────────────────────────────────────────
    if (!shouldersOk || !hipsOk) {
      const s = this.getState();
      return {
        ...s,
        debugInfo: {
          smoothedAngle: 0,
          rawAngle: 0,
          counter1: this.goodFrames,
          counter2: this.badFrameCount,
          leftVisible: shouldersOk,
          rightVisible: hipsOk,
          repBlockedReason: `visibility_fail | shoulders=${shouldersOk} hips=${hipsOk} lSh=${p(lShoulder.visibility)} rSh=${p(rShoulder.visibility)} lHip=${p(lHip.visibility)} rHip=${p(rHip.visibility)}`,
          frameSkipped: true,
        },
      };
    }

    // Best-visible-side selection
    const shoulder = lShOk ? lShoulder : rShoulder;
    const hip = lHipOk ? lHip : rHip;
    const ankleOk = lAnkOk || rAnkOk;
    const ankle = ankleOk ? (lAnkOk ? lAnkle : rAnkle) : null;

    // Body-line alignment angle at the hip (shoulder → hip → ankle)
    let alignmentAngle = 180;
    if (ankle) {
      alignmentAngle = calculateAngle(shoulder, hip, ankle);
    }

    let frameScore = 100;
    let repBlockedReason: string | null = null;

    if (ankle) {
      // Hip deviation relative to the shoulder–ankle midpoint
      const midY = (shoulder.y + ankle.y) / 2;
      const hipDeviation = hip.y - midY; // positive = hip below line (sag)

      if (hipDeviation > 0.08) {
        feedback.push({ message: "Keep hips level — don't let them drop", severity: "error" });
        frameScore -= 25;
      } else if (hipDeviation < -0.12) {
        feedback.push({
          message: "Lower your hips — keep body in a straight line",
          severity: "warning",
        });
        frameScore -= 15;
      }
    }

    if (alignmentAngle < 155 && feedback.length === 0) {
      feedback.push({
        message: "Straighten your body — aim for a rigid plank line",
        severity: "warning",
      });
      frameScore -= 10;
    }

    const isGoodPosture = frameScore >= 75;

    if (isGoodPosture) {
      this.goodFrames++;
      this.badFrameCount = 0;
      this.phase = "holding";
      this.reps = Math.floor(this.goodFrames / ASSUMED_FPS);
      // Good posture is silent — feedback cleared so the panel stays clean
      feedback.length = 0;
    } else {
      this.badFrameCount++;
      repBlockedReason = `posture_break: score=${frameScore} angle=${Math.round(alignmentAngle)}° badFrames=${this.badFrameCount}/${BREAK_DEBOUNCE}`;
      if (this.badFrameCount >= BREAK_DEBOUNCE) {
        this.phase = "broken";
        console.log(
          `[Plank] POSTURE BREAK — goodFrames=${this.goodFrames} holdSeconds=${this.reps}`,
        );
      }
    }

    this.emaScore = 0.8 * this.emaScore + 0.2 * frameScore;

    return {
      reps: this.reps,
      formScore: Math.round(Math.max(0, Math.min(100, this.emaScore))),
      feedback,
      phase: this.phase,
      debugInfo: {
        smoothedAngle: Math.round(alignmentAngle * 10) / 10,
        rawAngle: Math.round(alignmentAngle * 10) / 10,
        counter1: this.goodFrames,
        counter2: this.badFrameCount,
        leftVisible: shouldersOk,
        rightVisible: hipsOk,
        repBlockedReason,
        frameSkipped: false,
      },
    };
  }

  reset() {
    this.reps = 0;
    this.phase = "broken";
    this.emaScore = 85;
    this.goodFrames = 0;
    this.badFrameCount = 0;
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
