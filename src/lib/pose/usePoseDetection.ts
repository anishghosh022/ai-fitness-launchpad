import { useEffect, useRef, useState } from "react";
import type { AnalyzerDebugInfo, ExerciseType, FormFeedback, RepAnalyzer } from "./types";
import { SquatAnalyzer } from "./exercises/squats";
import { PushupAnalyzer } from "./exercises/pushups";
import { LungeAnalyzer } from "./exercises/lunges";
import { JumpingJackAnalyzer } from "./exercises/jumpingJacks";
import { PlankAnalyzer } from "./exercises/plank";
import { MountainClimberAnalyzer } from "./exercises/mountainClimbers";
import { SitupAnalyzer } from "./exercises/situps";
import { ShoulderPressAnalyzer } from "./exercises/shoulderPress";
import { BicepCurlAnalyzer } from "./exercises/bicepCurl";
import { BurpeeAnalyzer } from "./exercises/burpees";
import { LandmarkEMAFilter, SpikeFilter, isSideAngle, preprocessFrame } from "./filters";
import { ActivationGate } from "./exerciseGating";

function createAnalyzer(exercise: ExerciseType): RepAnalyzer {
  switch (exercise) {
    case "squats":
      return new SquatAnalyzer();
    case "pushups":
      return new PushupAnalyzer();
    case "lunges":
      return new LungeAnalyzer();
    case "jumping-jacks":
      return new JumpingJackAnalyzer();
    case "plank":
      return new PlankAnalyzer();
    case "mountain-climbers":
      return new MountainClimberAnalyzer();
    case "situps":
      return new SitupAnalyzer();
    case "shoulder-press":
      return new ShoulderPressAnalyzer();
    case "bicep-curl":
      return new BicepCurlAnalyzer();
    case "burpees":
      return new BurpeeAnalyzer();
  }
}

/** Named joints shown in the per-joint visibility table. */
const VIS_JOINTS: Array<{ index: number; name: string }> = [
  { index: 11, name: "L.Shldr" },
  { index: 12, name: "R.Shldr" },
  { index: 13, name: "L.Elbow" },
  { index: 14, name: "R.Elbow" },
  { index: 15, name: "L.Wrist" },
  { index: 16, name: "R.Wrist" },
  { index: 23, name: "L.Hip" },
  { index: 24, name: "R.Hip" },
  { index: 25, name: "L.Knee" },
  { index: 26, name: "R.Knee" },
  { index: 27, name: "L.Ankle" },
  { index: 28, name: "R.Ankle" },
];

/** Per-joint visibility entry used in the debug panel. */
export interface JointVisibility {
  index: number;
  name: string;
  vis: number;
}

/** Hook-level debug data merged from the analyzer + frame pipeline. */
export interface PoseDebugInfo extends AnalyzerDebugInfo {
  phase: string;
  /** Average visibility (0–1) of the 10 key joints used by the spike filter. */
  keyVisibility: number;
  /** True if the last incoming frame was rejected by the spike filter. */
  spikeRejected: boolean;
  /** How many consecutive spike frames have been seen. */
  spikeConsecutive: number;
  /** Visibility of each named joint (12 joints, 0–1 scale). */
  perJointVisibility: JointVisibility[];
  /** Exercise posture confidence from the activation gate (0–1). */
  exerciseConfidence: number;
  /** Whether the activation gate is open (analyzer is processing frames). */
  gateActivated: boolean;
  /** Progress toward gate activation (0–1). */
  gateProgress: number;
}

const KEY_VIS_JOINTS = [11, 12, 13, 14, 23, 24, 25, 26, 27, 28] as const;

interface PoseDetectionResult {
  reps: number;
  formScore: number;
  feedback: FormFeedback[];
  isModelLoading: boolean;
  debugInfo: PoseDebugInfo | null;
  reset: () => void;
  /** True once the activation gate has confirmed the user is in the right position. */
  isExerciseReady: boolean;
  /** Guidance string while the gate is building up; null when gate is open. */
  guidance: string | null;
  /** 0–1 progress toward activation (for the alignment progress bar). */
  activationProgress: number;
}

const SIDE_ANGLE_WARNING: FormFeedback = {
  message: "Face the camera directly for accurate tracking",
  severity: "warning",
};

export function usePoseDetection(
  videoRef: React.RefObject<HTMLVideoElement | null>,
  canvasRef: React.RefObject<HTMLCanvasElement | null>,
  exercise: ExerciseType,
  isRunning: boolean,
): PoseDetectionResult {
  const [reps, setReps] = useState(0);
  const [formScore, setFormScore] = useState(100);
  const [feedback, setFeedback] = useState<FormFeedback[]>([]);
  const [isModelLoading, setIsModelLoading] = useState(true);
  const [debugInfo, setDebugInfo] = useState<PoseDebugInfo | null>(null);
  const [isExerciseReady, setIsExerciseReady] = useState(false);
  const [guidance, setGuidance] = useState<string | null>(null);
  const [activationProgress, setActivationProgress] = useState(0);

  const analyzerRef = useRef<RepAnalyzer>(createAnalyzer(exercise));
  // α = 0.5 → 2-frame effective window; responsive but removes single-frame noise
  const emaFilterRef = useRef(new LandmarkEMAFilter(0.5));
  // threshold = 0.20 normalised units; maxConsecutiveSpikes = 2 prevents freeze on fast movement
  const spikeFilterRef = useRef(new SpikeFilter(0.2, 2));
  const gateRef = useRef(new ActivationGate(exercise));
  const rafRef = useRef<number>(0);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const poseRef = useRef<any>(null);
  const processingRef = useRef(false);

  // Reset analyzer + filters + gate whenever the exercise changes
  useEffect(() => {
    analyzerRef.current = createAnalyzer(exercise);
    emaFilterRef.current.reset();
    spikeFilterRef.current.reset();
    gateRef.current.setExercise(exercise);
    setReps(0);
    setFormScore(100);
    setFeedback([]);
    setDebugInfo(null);
    setIsExerciseReady(false);
    setGuidance(null);
    setActivationProgress(0);
  }, [exercise]);

  // Initialise MediaPipe Pose once — dynamic import keeps it out of the SSR bundle
  useEffect(() => {
    let mounted = true;

    async function initPose() {
      const { Pose, POSE_CONNECTIONS } = await import("@mediapipe/pose");
      const { drawConnectors, drawLandmarks } = await import("@mediapipe/drawing_utils");

      const pose = new Pose({
        locateFile: (file: string) =>
          `https://cdn.jsdelivr.net/npm/@mediapipe/pose@0.5.1675469404/${file}`,
      });

      pose.setOptions({
        modelComplexity: 1,
        smoothLandmarks: true, // MediaPipe's Kalman filter — keeps the skeleton overlay stable
        enableSegmentation: false,
        smoothSegmentation: false,
        minDetectionConfidence: 0.5,
        minTrackingConfidence: 0.5,
      });

      pose.onResults((results: { poseLandmarks?: unknown[] }) => {
        if (!mounted) return;
        processingRef.current = false;

        const canvas = canvasRef.current;
        const ctx = canvas?.getContext("2d");
        if (!canvas || !ctx) return;

        ctx.save();
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        if (!results.poseLandmarks) return;

        // Draw skeleton using MediaPipe's own smoothed landmarks (visually stable)
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        drawConnectors(ctx, results.poseLandmarks as any, POSE_CONNECTIONS, {
          color: "#00D084",
          lineWidth: 2,
        });
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        drawLandmarks(ctx, results.poseLandmarks as any, {
          color: "#00FF88",
          lineWidth: 1,
          radius: 3,
        });

        ctx.restore();

        // Analysis pipeline: spike-reject → EMA smooth → gate check → exercise analyzer
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        let lms = results.poseLandmarks as any;
        lms = spikeFilterRef.current.filter(lms);
        const spikeRejected = spikeFilterRef.current.wasRejected;
        const spikeConsecutive = spikeFilterRef.current.consecutiveSpikes;
        lms = emaFilterRef.current.update(lms);

        // Average visibility of the 10 key joints (used by the spike filter)
        const keyVisibility =
          KEY_VIS_JOINTS.reduce((sum, i) => sum + ((lms[i]?.visibility as number) ?? 0), 0) /
          KEY_VIS_JOINTS.length;

        // Per-joint visibility for the debug table
        const perJointVisibility: JointVisibility[] = VIS_JOINTS.map(({ index, name }) => ({
          index,
          name,
          vis: (lms[index]?.visibility as number) ?? 0,
        }));

        // ── Activation gate ───────────────────────────────────────────────────
        // Ensures the user is in the correct posture before any rep can be counted.
        const gating = gateRef.current.assess(lms);
        setIsExerciseReady(gating.isActivated);
        setGuidance(gating.guidance);
        setActivationProgress(gating.activationProgress);

        let analyzerDebug: AnalyzerDebugInfo;
        let phase: string;

        if (gating.isActivated) {
          // ── Gate open: run analyzer normally ─────────────────────────────
          const state = analyzerRef.current.update(lms);

          const finalFeedback: FormFeedback[] = isSideAngle(lms)
            ? [SIDE_ANGLE_WARNING, ...state.feedback]
            : state.feedback;

          setReps(state.reps);
          setFormScore(state.formScore);
          setFeedback(finalFeedback);

          phase = state.phase;
          analyzerDebug = state.debugInfo ?? {
            smoothedAngle: 0,
            rawAngle: 0,
            counter1: 0,
            counter2: 0,
            leftVisible: false,
            rightVisible: false,
            repBlockedReason: "no_debugInfo_returned",
            frameSkipped: true,
          };
        } else {
          // ── Gate closed: block analyzer, clear feedback ───────────────────
          // Reps and formScore intentionally not updated — they hold their last value.
          setFeedback([]);
          phase = "detecting";
          analyzerDebug = {
            smoothedAngle: 0,
            rawAngle: 0,
            counter1: 0,
            counter2: 0,
            leftVisible: false,
            rightVisible: false,
            repBlockedReason: `gate_closed | confidence=${(gating.confidence * 100).toFixed(0)}% (need ≥58%) | progress=${Math.round(gating.activationProgress * 100)}%`,
            frameSkipped: true,
          };
        }

        setDebugInfo({
          ...analyzerDebug,
          phase,
          keyVisibility,
          spikeRejected,
          spikeConsecutive,
          perJointVisibility,
          exerciseConfidence: gating.confidence,
          gateActivated: gating.isActivated,
          gateProgress: gating.activationProgress,
        });
      });

      if (mounted) {
        poseRef.current = pose;
        setIsModelLoading(false);
      }
    }

    initPose().catch(console.error);

    return () => {
      mounted = false;
      cancelAnimationFrame(rafRef.current);
      if (poseRef.current) {
        poseRef.current.close?.();
        poseRef.current = null;
      }
    };
    // canvasRef is stable — only run once
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // RAF loop — starts/stops with isRunning
  useEffect(() => {
    if (!isRunning) {
      cancelAnimationFrame(rafRef.current);
      return;
    }

    function processFrame() {
      rafRef.current = requestAnimationFrame(processFrame);

      const video = videoRef.current;
      const pose = poseRef.current;
      if (!video || !pose || processingRef.current) return;
      if (video.readyState < HTMLMediaElement.HAVE_ENOUGH_DATA) return;

      processingRef.current = true;
      // Send brightness/contrast-boosted frame for better low-light detection
      const frame = preprocessFrame(video, 640, 480);
      pose.send({ image: frame }).catch(() => {
        processingRef.current = false;
      });
    }

    rafRef.current = requestAnimationFrame(processFrame);
    return () => cancelAnimationFrame(rafRef.current);
  }, [isRunning, videoRef]);

  function reset() {
    analyzerRef.current.reset();
    emaFilterRef.current.reset();
    spikeFilterRef.current.reset();
    gateRef.current.reset();
    setReps(0);
    setFormScore(100);
    setFeedback([]);
    setDebugInfo(null);
    setIsExerciseReady(false);
    setGuidance(null);
    setActivationProgress(0);
  }

  return {
    reps,
    formScore,
    feedback,
    isModelLoading,
    debugInfo,
    reset,
    isExerciseReady,
    guidance,
    activationProgress,
  };
}
