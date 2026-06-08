import { calculateAngle } from "../angles";
import type { ExerciseState, FormFeedback, NormalizedLandmarkList, RepAnalyzer } from "../types";

const VIS = 0.5;
const DEBOUNCE = 2;

type Phase = "down" | "up";

/**
 * Detects situp reps.
 *
 * Tracks the knee → hip → shoulder angle (angle at the hip):
 *   - Lying flat:   ≈ 130–170° (torso in line with legs)
 *   - Torso raised: < 75°  (torso clearly above the hip)
 *
 * Rep counted when the torso returns to "down" after reaching "up".
 * Uses best-visible side; averages both when both chains are visible.
 */

/** Format visibility as a percentage string for console logs. */
function p(v: number | undefined): string {
  return `${Math.round((v ?? 0) * 100)}%`;
}

export class SitupAnalyzer implements RepAnalyzer {
  private reps = 0;
  private phase: Phase = "down";
  private emaScore = 85;
  private upFrames = 0;
  private downFrames = 0;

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
          smoothedAngle: 0,
          rawAngle: 0,
          counter1: this.upFrames,
          counter2: this.downFrames,
          leftVisible: false,
          rightVisible: false,
          repBlockedReason: `visibility_fail | lSh=${p(lShoulder.visibility)} lHip=${p(lHip.visibility)} lKnee=${p(lKnee.visibility)} rSh=${p(rShoulder.visibility)} rHip=${p(rHip.visibility)} rKnee=${p(rKnee.visibility)}`,
          frameSkipped: true,
        },
      };
    }

    // Angle at hip between knee and shoulder (knee–hip–shoulder)
    let torsoAngle: number;
    if (leftOk && rightOk) {
      torsoAngle =
        (calculateAngle(lKnee, lHip, lShoulder) + calculateAngle(rKnee, rHip, rShoulder)) / 2;
    } else if (leftOk) {
      torsoAngle = calculateAngle(lKnee, lHip, lShoulder);
    } else {
      torsoAngle = calculateAngle(rKnee, rHip, rShoulder);
    }

    let repBlockedReason: string | null = null;
    let repCountedThisFrame = false;
    const prevPhase = this.phase;

    if (torsoAngle < 75) {
      // Torso raised — "up" position
      this.upFrames++;
      this.downFrames = 0;
      if (this.upFrames >= DEBOUNCE) {
        this.phase = "up";
      } else {
        repBlockedReason = `need_up_debounce: ${this.upFrames}/${DEBOUNCE} frames <75°`;
      }
    } else if (torsoAngle > 135) {
      // Torso flat — "down" position
      this.downFrames++;
      this.upFrames = 0;
      if (this.downFrames >= DEBOUNCE && this.phase === "up") {
        this.reps++;
        this.phase = "down";
        this.downFrames = 0;
        repCountedThisFrame = true;
      } else if (this.downFrames < DEBOUNCE) {
        repBlockedReason = `need_down_debounce: ${this.downFrames}/${DEBOUNCE} frames >135°`;
      } else {
        repBlockedReason = `phase_not_up: phase="${this.phase}" (never hit <75° threshold)`;
      }
    } else {
      this.upFrames = 0;
      this.downFrames = 0;
      repBlockedReason = `mid_zone: ${Math.round(torsoAngle)}° (need <75° or >135°)`;
    }

    if (prevPhase !== this.phase) {
      console.log(
        `[Situp] PHASE ${prevPhase} → ${this.phase} | angle=${Math.round(torsoAngle)}° reps=${this.reps}`,
      );
    }
    if (repCountedThisFrame) {
      console.log(`[Situp] ✓ REP #${this.reps} | angle=${Math.round(torsoAngle)}°`);
    }

    let frameScore = 100;

    // Partial rep check — torso not fully raised
    if (this.phase === "up" && torsoAngle > 55) {
      feedback.push({ message: "Come up further — aim to touch your knees", severity: "warning" });
      frameScore -= 10;
    }

    this.emaScore = 0.8 * this.emaScore + 0.2 * frameScore;

    return {
      reps: this.reps,
      formScore: Math.round(Math.max(0, Math.min(100, this.emaScore))),
      feedback,
      phase: this.phase,
      debugInfo: {
        smoothedAngle: Math.round(torsoAngle * 10) / 10,
        rawAngle: Math.round(torsoAngle * 10) / 10,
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
