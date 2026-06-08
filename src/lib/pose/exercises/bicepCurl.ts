import { calculateAngle } from "../angles";
import type { ExerciseState, FormFeedback, NormalizedLandmarkList, RepAnalyzer } from "../types";

const VIS = 0.5;
const DEBOUNCE = 2;

type Phase = "extended" | "flexed";

/**
 * Detects bicep curl reps.
 *
 * Tracks the shoulder → elbow → wrist angle (elbow angle):
 *   - Arm extended (bottom):    > 150°
 *   - Arm fully curled (top):   < 55°
 *
 * Rep counted when the arm returns to "extended" after full flexion.
 * Uses average of both arms when both are visible; single arm otherwise.
 *
 * Swing detection: records shoulder.y when a curl begins. If the shoulder
 * drifts more than 0.06 normalized units by the time the "flexed" threshold
 * is reached, it flags momentum cheating.
 */

/** Format visibility as a percentage string for console logs. */
function p(v: number | undefined): string {
  return `${Math.round((v ?? 0) * 100)}%`;
}

export class BicepCurlAnalyzer implements RepAnalyzer {
  private reps = 0;
  private phase: Phase = "extended";
  private emaScore = 85;
  private flexedFrames = 0;
  private extendedFrames = 0;
  // Shoulder y recorded at the start of each curl, for swing detection
  private shoulderBaseY: number | null = null;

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
          counter1: this.flexedFrames,
          counter2: this.extendedFrames,
          leftVisible: false,
          rightVisible: false,
          repBlockedReason: `visibility_fail | lSh=${p(lShoulder.visibility)} lEl=${p(lElbow.visibility)} lWr=${p(lWrist.visibility)} rSh=${p(rShoulder.visibility)} rEl=${p(rElbow.visibility)} rWr=${p(rWrist.visibility)}`,
          frameSkipped: true,
        },
      };
    }

    let elbowAngle: number;
    const bestShoulder = leftOk ? lShoulder : rShoulder;

    if (leftOk && rightOk) {
      elbowAngle =
        (calculateAngle(lShoulder, lElbow, lWrist) + calculateAngle(rShoulder, rElbow, rWrist)) / 2;
    } else if (leftOk) {
      elbowAngle = calculateAngle(lShoulder, lElbow, lWrist);
    } else {
      elbowAngle = calculateAngle(rShoulder, rElbow, rWrist);
    }

    let repBlockedReason: string | null = null;
    let repCountedThisFrame = false;
    const prevPhase = this.phase;

    if (elbowAngle < 55) {
      // Arm fully curled
      this.flexedFrames++;
      this.extendedFrames = 0;

      // Record shoulder baseline when the curl is first confirmed
      if (this.flexedFrames === DEBOUNCE && this.shoulderBaseY === null) {
        this.shoulderBaseY = bestShoulder.y;
      }

      if (this.flexedFrames >= DEBOUNCE) {
        this.phase = "flexed";

        // Swing detection: shoulder should stay stable during the curl
        if (this.shoulderBaseY !== null) {
          const drift = Math.abs(bestShoulder.y - this.shoulderBaseY);
          if (drift > 0.06) {
            feedback.push({
              message: "Avoid swinging — keep elbows pinned at your sides",
              severity: "warning",
            });
          }
        }
      } else {
        repBlockedReason = `need_flexed_debounce: ${this.flexedFrames}/${DEBOUNCE} frames <55°`;
      }
    } else if (elbowAngle > 150) {
      // Arm extended
      this.extendedFrames++;
      this.flexedFrames = 0;
      this.shoulderBaseY = null; // reset swing baseline for next curl

      if (this.extendedFrames >= DEBOUNCE && this.phase === "flexed") {
        this.reps++;
        this.phase = "extended";
        this.extendedFrames = 0;
        repCountedThisFrame = true;
      } else if (this.extendedFrames < DEBOUNCE) {
        repBlockedReason = `need_extend_debounce: ${this.extendedFrames}/${DEBOUNCE} frames >150°`;
      } else {
        repBlockedReason = `phase_not_flexed: phase="${this.phase}" (never hit <55° threshold)`;
      }
    } else {
      this.flexedFrames = 0;
      this.extendedFrames = 0;
      repBlockedReason = `mid_zone: ${Math.round(elbowAngle)}° (need <55° or >150°)`;
    }

    if (prevPhase !== this.phase) {
      console.log(
        `[BicepCurl] PHASE ${prevPhase} → ${this.phase} | angle=${Math.round(elbowAngle)}° reps=${this.reps}`,
      );
    }
    if (repCountedThisFrame) {
      console.log(`[BicepCurl] ✓ REP #${this.reps} | angle=${Math.round(elbowAngle)}°`);
    }

    let frameScore = 100;
    if (feedback.length > 0) frameScore -= 15;

    // Partial curl — arm not fully raised
    if (this.phase === "flexed" && elbowAngle > 45) {
      feedback.push({ message: "Curl higher — squeeze the bicep at the top", severity: "warning" });
      frameScore -= 10;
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
        counter1: this.flexedFrames,
        counter2: this.extendedFrames,
        leftVisible: leftOk,
        rightVisible: rightOk,
        repBlockedReason: repCountedThisFrame ? null : repBlockedReason,
        frameSkipped: false,
      },
    };
  }

  reset() {
    this.reps = 0;
    this.phase = "extended";
    this.emaScore = 85;
    this.flexedFrames = 0;
    this.extendedFrames = 0;
    this.shoulderBaseY = null;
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
