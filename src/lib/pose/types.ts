export type ExerciseType =
  | "squats"
  | "pushups"
  | "lunges"
  | "jumping-jacks"
  | "plank"
  | "mountain-climbers"
  | "situps"
  | "shoulder-press"
  | "bicep-curl"
  | "burpees";

export interface NormalizedLandmark {
  x: number;
  y: number;
  z: number;
  visibility?: number;
}

export type NormalizedLandmarkList = NormalizedLandmark[];

export interface FormFeedback {
  message: string;
  severity: "error" | "warning";
}

/** Per-frame diagnostic data produced by each analyzer for the debug overlay. */
export interface AnalyzerDebugInfo {
  /** The fully smoothed angle used for state-machine decisions. */
  smoothedAngle: number;
  /** The pre-buffer angle (after EMA landmark smoothing, before AngleBuffer). */
  rawAngle: number;
  /** Down/lunge/open frame counter — whichever the exercise uses for "active" phase. */
  counter1: number;
  /** Up/stand/closed frame counter. */
  counter2: number;
  // ── NEW diagnostic fields (debug audit) ─────────────────────────────────
  /** True if the left-side joint chain passed the visibility threshold (VIS=0.5). */
  leftVisible: boolean;
  /** True if the right-side joint chain passed the visibility threshold (VIS=0.5). */
  rightVisible: boolean;
  /**
   * Human-readable reason why a rep was NOT counted this frame.
   * Null when a rep WAS just counted, or when the frame is in a neutral state.
   */
  repBlockedReason: string | null;
  /** True when this debugInfo was produced by the visibility-fail early-return path. */
  frameSkipped: boolean;
}

export interface ExerciseState {
  reps: number;
  formScore: number;
  feedback: FormFeedback[];
  phase: string;
  /** Populated every frame; undefined only if the frame was skipped entirely. */
  debugInfo?: AnalyzerDebugInfo;
}

export interface RepAnalyzer {
  update(landmarks: NormalizedLandmarkList): ExerciseState;
  reset(): void;
  getState(): ExerciseState;
}
