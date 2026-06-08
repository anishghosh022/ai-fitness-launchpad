import { calculateAngle } from "../angles";
import type { ExerciseState, FormFeedback, NormalizedLandmarkList, RepAnalyzer } from "../types";

const VIS = 0.5;
const DEBOUNCE = 2;

type Phase = "up" | "down";

export class PushupAnalyzer implements RepAnalyzer {
  private reps = 0;
  private phase: Phase = "up";
  private emaScore = 85;
  private downFrames = 0;
  private upFrames = 0;

  update(lm: NormalizedLandmarkList): ExerciseState {
    const feedback: FormFeedback[] = [];

    const lShoulder = lm[11],
      rShoulder = lm[12];
    const lElbow = lm[13],
      rElbow = lm[14];
    const lWrist = lm[15],
      rWrist = lm[16];
    const lHip = lm[23],
      rHip = lm[24];
    const lAnkle = lm[27],
      rAnkle = lm[28];

    const leftOk =
      (lShoulder.visibility ?? 0) > VIS &&
      (lElbow.visibility ?? 0) > VIS &&
      (lWrist.visibility ?? 0) > VIS;
    const rightOk =
      (rShoulder.visibility ?? 0) > VIS &&
      (rElbow.visibility ?? 0) > VIS &&
      (rWrist.visibility ?? 0) > VIS;

    // ── Visibility-fail path — return debug info so panel doesn't freeze ───────
    if (!leftOk && !rightOk) {
      console.log(
        `[Pushup] FRAME SKIP — visibility fail` +
          ` | L_shldr=${p(lShoulder.visibility)} L_elbow=${p(lElbow.visibility)} L_wrist=${p(lWrist.visibility)}` +
          ` | R_shldr=${p(rShoulder.visibility)} R_elbow=${p(rElbow.visibility)} R_wrist=${p(rWrist.visibility)}`,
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
          repBlockedReason: `visibility_fail | L_shldr=${p(lShoulder.visibility)} L_elbow=${p(lElbow.visibility)} L_wrist=${p(lWrist.visibility)} R_shldr=${p(rShoulder.visibility)} R_elbow=${p(rElbow.visibility)} R_wrist=${p(rWrist.visibility)}`,
          frameSkipped: true,
        },
      };
    }

    let rawAngle: number;
    if (leftOk && rightOk) {
      rawAngle =
        (calculateAngle(lShoulder, lElbow, lWrist) + calculateAngle(rShoulder, rElbow, rWrist)) / 2;
    } else if (leftOk) {
      rawAngle = calculateAngle(lShoulder, lElbow, lWrist);
    } else {
      rawAngle = calculateAngle(rShoulder, rElbow, rWrist);
    }

    // AngleBuffer removed — use EMA-smoothed landmark angle directly (no triple-smoothing)
    const elbowAngle = rawAngle;

    // ── State machine with rep-block diagnosis ────────────────────────────────
    let repBlockedReason: string | null = null;
    let repCountedThisFrame = false;
    const prevPhase = this.phase;

    // Middle zone (80–150°) resets both counters — partial reps never count
    if (elbowAngle < 80) {
      this.downFrames++;
      this.upFrames = 0;
      if (this.downFrames >= DEBOUNCE) {
        this.phase = "down";
      } else {
        repBlockedReason = `need_down_debounce: ${this.downFrames}/${DEBOUNCE} frames <80°`;
      }
    } else if (elbowAngle > 150) {
      this.upFrames++;
      this.downFrames = 0;
      if (this.upFrames >= DEBOUNCE && this.phase === "down") {
        this.reps++;
        this.phase = "up";
        this.upFrames = 0;
        repCountedThisFrame = true;
      } else if (this.upFrames < DEBOUNCE) {
        repBlockedReason = `need_up_debounce: ${this.upFrames}/${DEBOUNCE} frames >150°`;
      } else {
        // upFrames >= DEBOUNCE but phase !== "down" — never reached bottom
        repBlockedReason = `phase_not_down: phase="${this.phase}" (never hit <80° threshold)`;
      }
    } else {
      this.downFrames = 0;
      this.upFrames = 0;
      repBlockedReason = `mid_zone: ${Math.round(elbowAngle)}° (need <80° or >150°)`;
    }

    // ── Console logging: transitions + rep counts only ────────────────────────
    if (prevPhase !== this.phase) {
      console.log(
        `[Pushup] PHASE ${prevPhase} → ${this.phase}` +
          ` | angle=${Math.round(elbowAngle)}° reps=${this.reps}`,
      );
    }
    if (repCountedThisFrame) {
      console.log(`[Pushup] ✓ REP #${this.reps} | angle=${Math.round(elbowAngle)}°`);
    }

    let frameScore = 100;

    // Depth check
    if (this.phase === "down" && elbowAngle > 105) {
      feedback.push({ message: "Lower your chest — aim for 90° elbows", severity: "warning" });
      frameScore -= 10;
    }

    // Body alignment — hips should not sag or pike
    const hipOk = (lHip.visibility ?? 0) > VIS || (rHip.visibility ?? 0) > VIS;
    const ankleOk = (lAnkle.visibility ?? 0) > VIS || (rAnkle.visibility ?? 0) > VIS;
    if (hipOk && ankleOk) {
      const shoulder = leftOk ? lShoulder : rShoulder;
      const hip = (lHip.visibility ?? 0) > VIS ? lHip : rHip;
      const ankle = (lAnkle.visibility ?? 0) > VIS ? lAnkle : rAnkle;
      const bodyAngle = calculateAngle(shoulder, hip, ankle);

      if (bodyAngle < 155) {
        const vertDiff = hip.y - shoulder.y;
        if (vertDiff > 0.06) {
          feedback.push({ message: "Engage your core — hips are dropping", severity: "error" });
          frameScore -= 25;
        } else if (vertDiff < -0.06) {
          feedback.push({
            message: "Lower your hips — keep body in a straight line",
            severity: "warning",
          });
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
        smoothedAngle: Math.round(elbowAngle * 10) / 10,
        rawAngle: Math.round(elbowAngle * 10) / 10, // same as smoothedAngle — AngleBuffer removed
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
