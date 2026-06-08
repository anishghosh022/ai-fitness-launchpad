import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import Webcam from "react-webcam";
import { toast } from "sonner";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { useAuth } from "@/lib/auth/AuthProvider";
import {
  completeWorkoutSession,
  createWorkoutSession,
  saveAIAnalysis,
} from "@/lib/api/workouts.functions";
import { usePoseDetection } from "@/lib/pose/usePoseDetection";
import type { ExerciseType } from "@/lib/pose/types";
import {
  calibrateFormScore,
  calcCompletionPct,
  estimateCalories,
  formatDuration,
  type PersonalizationConfig,
  DEFAULT_PERSONALIZATION,
} from "@/lib/pose/metrics";
import { getFitnessProfile } from "@/lib/api/fitness-profile.functions";
import {
  startSession,
  advanceExercise,
  updateSession,
  endSession,
  resetSession,
  subscribeWorkoutSession,
  getWorkoutSessionSnapshot,
  type ExerciseQueueItem,
  type CompletedExerciseStats,
} from "@/lib/workout/workoutSessionStore";
import { voiceCoach } from "@/lib/voice/voiceCoach";
import { Volume2, VolumeX } from "lucide-react";

export const Route = createFileRoute("/ai-workout")({
  validateSearch: (search: Record<string, unknown>) => ({
    exercise: typeof search.exercise === "string" ? search.exercise : undefined,
    /** Comma-separated list of follow-up exercise IDs for routine mode. */
    queue: typeof search.queue === "string" ? search.queue : undefined,
    routineName: typeof search.routineName === "string" ? search.routineName : undefined,
  }),
  component: AIWorkoutPage,
});

const EXERCISES: { id: ExerciseType; label: string; category: "strength" | "cardio" | "core" }[] = [
  { id: "squats", label: "Squats", category: "strength" },
  { id: "pushups", label: "Push-ups", category: "strength" },
  { id: "lunges", label: "Lunges", category: "strength" },
  { id: "shoulder-press", label: "Shoulder Press", category: "strength" },
  { id: "bicep-curl", label: "Bicep Curl", category: "strength" },
  { id: "jumping-jacks", label: "Jumping Jacks", category: "cardio" },
  { id: "mountain-climbers", label: "Mtn. Climbers", category: "cardio" },
  { id: "plank", label: "Plank", category: "core" },
  { id: "situps", label: "Sit-ups", category: "core" },
  { id: "burpees", label: "Burpees", category: "cardio" },
];

type WorkoutStatus = "idle" | "active" | "paused" | "transitioning" | "finished";

const MILESTONES = [5, 10, 15, 20, 25, 30, 40, 50] as const;
const MILESTONE_MESSAGES: Record<number, string> = {
  5: "5 reps. Good start.",
  10: "10 reps. Keep going!",
  15: "15 reps. Excellent.",
  20: "20 reps. You're crushing it!",
  25: "25 reps. Keep pushing!",
  30: "30 reps. Outstanding!",
  40: "40 reps. Incredible endurance!",
  50: "50 reps. Legendary!",
};

const EXERCISE_THRESHOLDS: Record<
  string,
  {
    t1: { label: string; condition: string; met: (a: number) => boolean };
    t2: { label: string; condition: string; met: (a: number) => boolean };
    eligiblePhase: string;
    unit: string;
  }
> = {
  squats: {
    t1: { label: "Down", condition: "knee <90°", met: (a) => a < 90 },
    t2: { label: "Up", condition: "knee >160°", met: (a) => a > 160 },
    eligiblePhase: "down",
    unit: "°",
  },
  pushups: {
    t1: { label: "Down", condition: "elbow <80°", met: (a) => a < 80 },
    t2: { label: "Up", condition: "elbow >150°", met: (a) => a > 150 },
    eligiblePhase: "down",
    unit: "°",
  },
  lunges: {
    t1: { label: "Lunge", condition: "knee <100°", met: (a) => a < 100 },
    t2: { label: "Stand", condition: "knee >155°", met: (a) => a > 155 },
    eligiblePhase: "lunging",
    unit: "°",
  },
  "jumping-jacks": {
    t1: { label: "Open", condition: "spread >1.6×", met: (a) => a > 1.6 },
    t2: { label: "Close", condition: "spread <0.8×", met: (a) => a < 0.8 },
    eligiblePhase: "open",
    unit: "×",
  },
  plank: {
    t1: { label: "Good", condition: "align >155°", met: (a) => a > 155 },
    t2: { label: "Break", condition: "align <140°", met: (a) => a < 140 },
    eligiblePhase: "holding",
    unit: "°",
  },
  "mountain-climbers": {
    t1: { label: "Driven", condition: "S-H-K <60°", met: (a) => a < 60 },
    t2: { label: "Extend", condition: "S-H-K >140°", met: (a) => a > 140 },
    eligiblePhase: "L:driven",
    unit: "°",
  },
  situps: {
    t1: { label: "Up", condition: "torso <75°", met: (a) => a < 75 },
    t2: { label: "Down", condition: "torso >135°", met: (a) => a > 135 },
    eligiblePhase: "up",
    unit: "°",
  },
  "shoulder-press": {
    t1: { label: "Up", condition: "elbow >155°", met: (a) => a > 155 },
    t2: { label: "Down", condition: "elbow <90°", met: (a) => a < 90 },
    eligiblePhase: "up",
    unit: "°",
  },
  "bicep-curl": {
    t1: { label: "Curl", condition: "elbow <55°", met: (a) => a < 55 },
    t2: { label: "Extend", condition: "elbow >150°", met: (a) => a > 150 },
    eligiblePhase: "flexed",
    unit: "°",
  },
  burpees: {
    t1: { label: "Squat", condition: "knee <100°", met: (a) => a < 100 },
    t2: { label: "Stand", condition: "knee >155°", met: (a) => a > 155 },
    eligiblePhase: "squat",
    unit: "°",
  },
};

interface FinalStats {
  reps: number;
  formScore: number;
  savedFormScore: number;
  durationSeconds: number;
  calories: number;
  completionPct: number;
  completedExercises: CompletedExerciseStats[];
  totalCalories: number;
  totalReps: number;
  isRoutine: boolean;
  routineName: string | null;
}

interface TransitionState {
  completedLabel: string;
  completedReps: number;
  completedFormScore: number;
  completedDuration: number;
  next: ExerciseQueueItem;
}

function AIWorkoutPage() {
  return (
    <ProtectedRoute>
      <WorkoutEngine />
    </ProtectedRoute>
  );
}

function WorkoutEngine() {
  const { session } = useAuth();
  const queryClient = useQueryClient();
  const token = session?.access_token ?? "";

  // ── Store subscription ───────────────────────────────────────────────────
  const {
    elapsedSeconds,
    exerciseElapsedSeconds,
    exerciseQueue,
    completedExercises: storeCompletedExercises,
    currentExerciseIndex,
    totalExerciseCount,
    isRoutineMode,
    routineName: storeRoutineName,
    totalCalories: storeTotalCalories,
  } = useSyncExternalStore(
    subscribeWorkoutSession,
    getWorkoutSessionSnapshot,
    getWorkoutSessionSnapshot,
  );

  // ── Fitness profile ──────────────────────────────────────────────────────
  const { data: fitnessProfile } = useQuery({
    queryKey: ["fitness-profile"],
    queryFn: () => getFitnessProfile({ data: { accessToken: token } }),
    enabled: !!token,
    staleTime: Infinity,
    gcTime: 10 * 60 * 1000,
  });

  const personalization = useMemo<PersonalizationConfig>(() => {
    if (!fitnessProfile) return DEFAULT_PERSONALIZATION;
    return {
      weightKg: fitnessProfile.weight_kg,
      fitnessLevel: fitnessProfile.fitness_level,
      fitnessGoal: fitnessProfile.fitness_goal,
    };
  }, [fitnessProfile]);

  const personalizationRef = useRef<PersonalizationConfig>(personalization);
  personalizationRef.current = personalization;

  const webcamRef = useRef<Webcam>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  // ── URL search params ────────────────────────────────────────────────────
  const {
    exercise: exerciseParam,
    queue: queueParam,
    routineName: routineNameParam,
  } = Route.useSearch();
  const EXERCISE_IDS = EXERCISES.map((e) => e.id as string);

  const urlQueue = useMemo<ExerciseQueueItem[]>(() => {
    if (!queueParam) return [];
    return queueParam
      .split(",")
      .filter((id) => EXERCISE_IDS.includes(id))
      .map((id) => ({
        exercise: id as ExerciseType,
        label: EXERCISES.find((e) => e.id === id)!.label,
      }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [queueParam]);

  // ── Component state ──────────────────────────────────────────────────────
  const [exercise, setExercise] = useState<ExerciseType>(
    exerciseParam && EXERCISE_IDS.includes(exerciseParam)
      ? (exerciseParam as ExerciseType)
      : "squats",
  );
  const [status, setStatus] = useState<WorkoutStatus>("idle");
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [showDebug, setShowDebug] = useState(false);
  const [finalStats, setFinalStats] = useState<FinalStats | null>(null);
  const [transition, setTransition] = useState<TransitionState | null>(null);
  const [isCountingDown, setIsCountingDown] = useState(false);

  const repsOffsetRef = useRef(0);
  const [isMuted, setIsMuted] = useState(false);
  const announcedMilestonesRef = useRef(new Set<number>());
  const lastVoicedFeedbackRef = useRef<string | null>(null);

  // ── Restore active session on mount ─────────────────────────────────────
  const hasRestoredRef = useRef(false);
  useEffect(() => {
    if (hasRestoredRef.current) return;
    hasRestoredRef.current = true;
    const snap = getWorkoutSessionSnapshot();
    if (
      (snap.status === "active" || snap.status === "paused") &&
      snap.sessionId &&
      snap.currentExercise
    ) {
      setExercise(snap.currentExercise);
      setSessionId(snap.sessionId);
      setStatus(snap.status === "active" ? "active" : "paused");
      repsOffsetRef.current = snap.reps;
      for (const m of MILESTONES) {
        if (snap.reps >= m) announcedMilestonesRef.current.add(m);
      }
    }
  }, []);

  // Sync exercise from URL when idle
  useEffect(() => {
    if (status === "idle" && exerciseParam && EXERCISE_IDS.includes(exerciseParam)) {
      setExercise(exerciseParam as ExerciseType);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [exerciseParam, status]);

  useEffect(() => {
    if (!videoRef.current && webcamRef.current?.video) {
      videoRef.current = webcamRef.current.video;
    }
  });

  // Dismiss countdown once session is truly active
  useEffect(() => {
    if (status === "active") setIsCountingDown(false);
  }, [status]);

  const {
    reps,
    formScore,
    feedback,
    isModelLoading,
    debugInfo,
    reset,
    isExerciseReady,
    guidance,
    activationProgress,
  } = usePoseDetection(videoRef, canvasRef, exercise, status === "active");

  const totalRepsDisplay = repsOffsetRef.current + reps;

  useEffect(() => {
    if (status !== "active" || !isExerciseReady) return;
    const liveCals = estimateCalories(
      exercise,
      totalRepsDisplay,
      exerciseElapsedSeconds,
      formScore,
      personalizationRef.current,
    );
    updateSession({ caloriesBurned: liveCals, reps: totalRepsDisplay, formScore });
  }, [
    exerciseElapsedSeconds,
    reps,
    formScore,
    status,
    exercise,
    totalRepsDisplay,
    isExerciseReady,
  ]);

  // ── Voice coach effects ───────────────────────────────────────────────────

  // Cancel speech on unmount (e.g. navigating away mid-workout)
  useEffect(() => {
    return () => voiceCoach.cancel();
  }, []);

  // Reset milestone Set + last voiced feedback whenever exercise type changes
  useEffect(() => {
    announcedMilestonesRef.current.clear();
    lastVoicedFeedbackRef.current = null;
  }, [exercise]);

  // Rep milestone announcements — each milestone fires exactly once per exercise
  useEffect(() => {
    if (status !== "active" || !isExerciseReady) return;
    for (const m of MILESTONES) {
      if (totalRepsDisplay >= m && !announcedMilestonesRef.current.has(m)) {
        announcedMilestonesRef.current.add(m);
        voiceCoach.speak(MILESTONE_MESSAGES[m] ?? `${m} reps!`, 3, "milestone");
        break; // announce one milestone per render cycle; next fires on following render
      }
    }
  }, [totalRepsDisplay, status, isExerciseReady]);

  // Form feedback voice — voices the top feedback when it changes to a new message.
  // Resets tracking when feedback clears so the same correction can re-fire after
  // the athlete fixes and then breaks form again (subject to text cooldown).
  useEffect(() => {
    if (status !== "active" || !isExerciseReady) return;
    if (feedback.length === 0) {
      lastVoicedFeedbackRef.current = null;
      return;
    }
    const topFeedback = feedback.find((f) => f.severity === "error") ?? feedback[0];
    if (topFeedback.message === lastVoicedFeedbackRef.current) return;
    lastVoicedFeedbackRef.current = topFeedback.message;
    voiceCoach.speak(
      topFeedback.message,
      topFeedback.severity === "error" ? 1 : 2,
      "critical",
    );
  }, [feedback, status, isExerciseReady]);

  // ── Handlers ──────────────────────────────────────────────────────────────

  async function handleStart() {
    if (!session?.access_token) return;
    const label = EXERCISES.find((e) => e.id === exercise)!.label;
    try {
      const sess = await createWorkoutSession({
        data: {
          accessToken: session.access_token,
          workoutId: null,
          workoutTitle:
            urlQueue.length > 0
              ? `AI ${routineNameParam ?? "Routine"} Session`
              : `AI ${label} Session`,
        },
      });
      setSessionId(sess.id);
      repsOffsetRef.current = 0;
      reset();
      setStatus("active");
      startSession({
        sessionId: sess.id,
        exercise,
        exerciseLabel: label,
        exerciseQueue: urlQueue,
        routineName: routineNameParam,
      });
    } catch (err) {
      console.error("[handleStart] Failed to create session:", err);
      toast.error("Could not start session — check your connection");
      setIsCountingDown(false);
    }
  }

  function handlePause() {
    setStatus("paused");
    updateSession({ status: "paused" });
  }

  function handleResume() {
    setStatus("active");
    updateSession({ status: "active" });
  }

  async function handleFinish() {
    if (!session?.access_token || !sessionId) return;
    setIsSaving(true);

    const config = personalizationRef.current;
    const durationSeconds = exerciseElapsedSeconds;
    const calories = estimateCalories(
      exercise,
      totalRepsDisplay,
      durationSeconds,
      formScore,
      config,
    );
    const completionPct = calcCompletionPct(
      exercise,
      totalRepsDisplay,
      durationSeconds,
      formScore,
      config,
    );
    const savedFormScore = calibrateFormScore(formScore, totalRepsDisplay, config.fitnessLevel);
    const feedbackMessages = feedback.map((f) => f.message);

    try {
      await saveAIAnalysis({
        data: {
          accessToken: session.access_token,
          sessionId,
          exerciseName: exercise,
          repCount: totalRepsDisplay,
          formScore: savedFormScore,
          feedback: feedbackMessages,
        },
      });

      const remaining = exerciseQueue;

      if (remaining.length > 0) {
        const currentStats: CompletedExerciseStats = {
          exercise,
          exerciseLabel: EXERCISES.find((e) => e.id === exercise)!.label,
          reps: totalRepsDisplay,
          formScore: savedFormScore,
          calories,
          durationSeconds,
          completedAt: Date.now(),
        };
        const next = advanceExercise(currentStats);
        if (next) {
          setTransition({
            completedLabel: EXERCISES.find((e) => e.id === exercise)!.label,
            completedReps: totalRepsDisplay,
            completedFormScore: savedFormScore,
            completedDuration: durationSeconds,
            next,
          });
          updateSession({ status: "paused" });
          setStatus("transitioning");
        }
      } else {
        const allCompleted = storeCompletedExercises;
        const grandCalories = storeTotalCalories + calories;
        const grandReps = allCompleted.reduce((s, c) => s + c.reps, 0) + totalRepsDisplay;
        const totalDurationSeconds = elapsedSeconds;
        const totalDurationMinutes = parseFloat((totalDurationSeconds / 60).toFixed(2));

        await completeWorkoutSession({
          data: {
            accessToken: session.access_token,
            sessionId,
            durationMinutes: totalDurationMinutes,
            caloriesBurned: grandCalories,
            completionPct,
            aiFormScore: savedFormScore,
          },
        });

        queryClient.invalidateQueries({ queryKey: ["recent-sessions"] });
        queryClient.invalidateQueries({ queryKey: ["dashboard-stats"] });

        setFinalStats({
          reps: totalRepsDisplay,
          formScore,
          savedFormScore,
          durationSeconds: totalDurationSeconds,
          calories: grandCalories,
          completionPct,
          completedExercises: [
            ...allCompleted,
            {
              exercise,
              exerciseLabel: EXERCISES.find((e) => e.id === exercise)!.label,
              reps: totalRepsDisplay,
              formScore: savedFormScore,
              calories,
              durationSeconds,
              completedAt: Date.now(),
            },
          ],
          totalCalories: grandCalories,
          totalReps: grandReps,
          isRoutine: isRoutineMode,
          routineName: storeRoutineName,
        });

        endSession({
          exercise: EXERCISES.find((e) => e.id === exercise)!.label,
          routineName: storeRoutineName,
          durationSeconds: totalDurationSeconds,
          calories: grandCalories,
          reps: totalRepsDisplay,
          formScore: savedFormScore,
          completedAt: Date.now(),
          exerciseCount: allCompleted.length + 1,
          totalCalories: grandCalories,
        });
        voiceCoach.speak("Workout complete. Great job!", 2, "transition");
        setStatus("finished");
        toast.success("Workout saved!");
      }
    } catch (err) {
      console.error("[handleFinish] Save failed:", err);
      toast.error("Failed to save — please try again");
    } finally {
      setIsSaving(false);
    }
  }

  function handleContinueToNext() {
    if (!transition) return;
    voiceCoach.speak(`Well done. Next up: ${transition.next.label}.`, 2, "transition");
    setExercise(transition.next.exercise);
    repsOffsetRef.current = 0;
    reset();
    setStatus("active");
    updateSession({ status: "active" });
    setTransition(null);
  }

  async function handleSkipToFinish() {
    if (!session?.access_token || !sessionId) return;
    setIsSaving(true);
    try {
      const allCompleted = storeCompletedExercises;
      const grandCalories = storeTotalCalories;
      const totalDurationSeconds = elapsedSeconds;
      const totalDurationMinutes = parseFloat((totalDurationSeconds / 60).toFixed(2));

      await completeWorkoutSession({
        data: {
          accessToken: session.access_token,
          sessionId,
          durationMinutes: totalDurationMinutes,
          caloriesBurned: grandCalories,
          completionPct: Math.round((allCompleted.length / totalExerciseCount) * 100),
          aiFormScore: allCompleted.length
            ? Math.round(allCompleted.reduce((s, c) => s + c.formScore, 0) / allCompleted.length)
            : 0,
        },
      });

      queryClient.invalidateQueries({ queryKey: ["recent-sessions"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard-stats"] });

      const grandReps = allCompleted.reduce((s, c) => s + c.reps, 0);
      setFinalStats({
        reps: 0,
        formScore: 0,
        savedFormScore: 0,
        durationSeconds: totalDurationSeconds,
        calories: grandCalories,
        completionPct: Math.round((allCompleted.length / totalExerciseCount) * 100),
        completedExercises: allCompleted,
        totalCalories: grandCalories,
        totalReps: grandReps,
        isRoutine: true,
        routineName: storeRoutineName,
      });

      endSession({
        exercise: allCompleted[allCompleted.length - 1]?.exerciseLabel ?? "Routine",
        routineName: storeRoutineName,
        durationSeconds: totalDurationSeconds,
        calories: grandCalories,
        reps: grandReps,
        formScore: allCompleted.length
          ? Math.round(allCompleted.reduce((s, c) => s + c.formScore, 0) / allCompleted.length)
          : 0,
        completedAt: Date.now(),
        exerciseCount: allCompleted.length,
        totalCalories: grandCalories,
      });
      voiceCoach.speak("Workout complete. Great job!", 2, "transition");
      setStatus("finished");
      setTransition(null);
      toast.success("Workout saved!");
    } catch (err) {
      console.error("[handleSkipToFinish] Save failed:", err);
      toast.error("Failed to save — please try again");
    } finally {
      setIsSaving(false);
    }
  }

  function handleNewWorkout() {
    voiceCoach.cancel();
    setIsCountingDown(false);
    setStatus("idle");
    setSessionId(null);
    setFinalStats(null);
    setTransition(null);
    setShowDebug(false);
    repsOffsetRef.current = 0;
    reset();
    resetSession();
  }

  // ── Derived display values ────────────────────────────────────────────────
  const formColor = formScore >= 80 ? "#00D084" : formScore >= 60 ? "#F59E0B" : "#EF4444";
  const savedFormColor = finalStats
    ? finalStats.savedFormScore >= 80
      ? "#00D084"
      : finalStats.savedFormScore >= 60
        ? "#F59E0B"
        : "#EF4444"
    : "#F5F5F5";

  const formatTime = (s: number) => {
    const m = Math.floor(s / 60)
      .toString()
      .padStart(2, "0");
    const sec = (s % 60).toString().padStart(2, "0");
    return `${m}:${sec}`;
  };

  const angleLabel =
    exercise === "jumping-jacks"
      ? "Spread ratio"
      : exercise === "plank"
        ? "Body alignment"
        : exercise === "mountain-climbers"
          ? "S-H-K angle (L)"
          : exercise === "situps"
            ? "Torso angle"
            : exercise === "burpees"
              ? "Knee angle"
              : "Angle (EMA-only)";

  const chainLabels =
    exercise === "jumping-jacks"
      ? { left: "Arms chain", right: "Legs chain" }
      : exercise === "mountain-climbers"
        ? { left: "L chain (vis)", right: "R chain (vis)" }
        : exercise === "plank"
          ? { left: "Shoulders (vis)", right: "Hips (vis)" }
          : exercise === "burpees"
            ? { left: "L side", right: "R side" }
            : { left: "L joints", right: "R joints" };

  const routineProgressPct =
    totalExerciseCount > 1
      ? Math.round(
          ((currentExerciseIndex + (status === "finished" ? 1 : 0)) / totalExerciseCount) * 100,
        )
      : 0;

  // ── Render ────────────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-[#0D0D0D] text-white flex flex-col items-center py-10 px-4">
      <WorkoutStyles />

      {/* Pre-workout countdown overlay */}
      {isCountingDown && (
        <CountdownOverlay
          onComplete={handleStart}
          onGo={() => voiceCoach.speak("Let's begin!", 2, "transition")}
        />
      )}

      <h1 className="text-4xl font-bold text-[#00D084] mb-1">AI Workout</h1>
      <p className="text-[#B0B0B0] text-sm mb-6">Real-time pose detection &amp; form analysis</p>

      {/* Routine progress header */}
      {(isRoutineMode || (status === "idle" && urlQueue.length > 0)) && status !== "finished" && (
        <RoutineProgressHeader
          routineName={storeRoutineName ?? routineNameParam ?? "Routine"}
          currentIndex={currentExerciseIndex}
          totalCount={totalExerciseCount > 1 ? totalExerciseCount : 1 + urlQueue.length}
          nextExercise={exerciseQueue[0] ?? null}
          progressPct={routineProgressPct}
          status={status}
        />
      )}

      {/* Exercise picker (idle only) */}
      {status === "idle" && !isCountingDown && (
        <div className="flex gap-3 mb-8 flex-wrap justify-center">
          {EXERCISES.map((ex) => (
            <button
              key={ex.id}
              onClick={() => setExercise(ex.id)}
              className={`px-5 py-2 rounded-full text-sm font-medium border transition-all duration-200 hover:scale-105 active:scale-95 ${
                exercise === ex.id
                  ? "bg-[#00D084] text-black border-[#00D084] shadow-[0_0_18px_-5px_#00D084]"
                  : "bg-transparent text-white border-[#2A2A2A] hover:border-[#00D084] hover:text-[#00D084]"
              }`}
            >
              {ex.label}
            </button>
          ))}
        </div>
      )}

      {/* Active session badge */}
      {status !== "idle" && status !== "transitioning" && (
        <div
          className={`mb-3 px-4 py-1 rounded-full text-sm transition-all duration-300 ${
            status === "paused"
              ? "bg-yellow-500/10 border border-yellow-500/30 text-yellow-400"
              : "bg-[#1A1A1A] border border-[#2A2A2A] text-[#B0B0B0]"
          }`}
        >
          {status === "paused" && "⏸ "}
          {EXERCISES.find((e) => e.id === exercise)?.label} &middot;{" "}
          {formatTime(exerciseElapsedSeconds)}
          {isRoutineMode && (
            <span className="ml-2 text-[#B0B0B0]">· Total {formatTime(elapsedSeconds)}</span>
          )}
        </div>
      )}

      {/* AI coach status bar (tracking indicator + mute toggle) */}
      {status === "active" && (
        <AIStatusBar
          isMuted={isMuted}
          onToggleMute={() => {
            const next = !isMuted;
            voiceCoach.setMuted(next);
            setIsMuted(next);
          }}
        />
      )}

      {/* Personalization banner */}
      {status !== "finished" && status !== "transitioning" && (
        <PersonalizationBanner config={personalization} hasProfile={!!fitnessProfile} />
      )}

      {/* Transition screen between exercises */}
      {status === "transitioning" && transition && (
        <ExerciseTransitionScreen
          transition={transition}
          isSaving={isSaving}
          onContinue={handleContinueToNext}
          onSkipFinish={handleSkipToFinish}
          onDiscard={handleNewWorkout}
          formatTime={formatTime}
        />
      )}

      {/* Webcam + canvas */}
      {status !== "transitioning" && (
        <div
          className={`relative rounded-2xl overflow-hidden border shadow-2xl mb-6 transition-all duration-700 ${
            status === "active"
              ? "border-[#00D084]/40 formai-active-glow"
              : status === "paused"
                ? "border-yellow-500/25"
                : "border-[#2A2A2A]"
          }`}
        >
          <Webcam
            ref={webcamRef}
            audio={false}
            mirrored={true}
            videoConstraints={{ width: 640, height: 480, facingMode: "user" }}
            className="block w-[640px] h-[480px] object-cover"
            style={{ maxWidth: "min(640px, 90vw)" }}
          />
          <canvas
            ref={canvasRef}
            width={640}
            height={480}
            className="absolute inset-0 w-full h-full pointer-events-none"
            style={{ transform: "scaleX(-1)" }}
          />

          {/* AI model loading overlay */}
          <AILoadingOverlay isModelLoading={isModelLoading} />

          {/* Detection activation overlay */}
          {status === "active" && !isExerciseReady && !isModelLoading && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/55 pointer-events-none">
              <div className="text-center max-w-[300px] px-4">
                {activationProgress > 0.12 ? (
                  <>
                    <div className="w-7 h-7 border-2 border-[#00D084] border-t-transparent rounded-full animate-spin mx-auto mb-3" />
                    <p className="text-[#00D084] text-sm font-semibold mb-3">
                      {guidance ?? "Getting ready…"}
                    </p>
                    <div className="w-44 h-1.5 bg-[#2A2A2A] rounded-full overflow-hidden mx-auto">
                      <div
                        className="h-full bg-[#00D084] rounded-full transition-all duration-200"
                        style={{ width: `${activationProgress * 100}%` }}
                      />
                    </div>
                  </>
                ) : (
                  <>
                    <p className="text-white text-sm font-semibold mb-1">
                      {guidance ?? "Position yourself"}
                    </p>
                    <p className="text-[#B0B0B0] text-xs">Reps will count once detected</p>
                  </>
                )}
              </div>
            </div>
          )}

          {/* Pause overlay */}
          {status === "paused" && <PauseOverlay />}

          {/* Finished summary overlay */}
          {status === "finished" && finalStats && (
            <FinishedOverlay
              finalStats={finalStats}
              exercise={exercise}
              formatTime={formatTime}
              savedFormColor={savedFormColor}
            />
          )}

          {status === "active" && (
            <button
              onClick={() => setShowDebug((d) => !d)}
              className="absolute top-2 right-2 z-10 px-2 py-1 rounded text-[10px] font-mono bg-black/60 border border-[#2A2A2A] text-[#B0B0B0] hover:border-[#00D084] hover:text-[#00D084] transition-colors"
            >
              {showDebug ? "HIDE DEBUG" : "DEBUG"}
            </button>
          )}

          {showDebug && status === "active" && (
            <DebugPanel
              exercise={exercise}
              fitnessProfile={fitnessProfile}
              personalization={personalization}
              debugInfo={debugInfo}
              angleLabel={angleLabel}
              chainLabels={chainLabels}
              reps={totalRepsDisplay}
              formScore={formScore}
              elapsedSeconds={exerciseElapsedSeconds}
            />
          )}
        </div>
      )}

      {/* Live stats row */}
      {status !== "transitioning" && (
        <div className="grid grid-cols-3 gap-4 mb-4 w-full max-w-lg">
          <AnimatedRepCounter
            label={exercise === "plank" ? "Hold (s)" : "Reps"}
            value={totalRepsDisplay}
            color="#00D084"
          />
          <StatCard label="Form" value={`${formScore}%`} color={formColor} />
          <StatCard label="Time" value={formatTime(exerciseElapsedSeconds)} color="#F5F5F5" />
        </div>
      )}

      {/* Session totals bar (routine mode) */}
      {isRoutineMode && status === "active" && storeCompletedExercises.length > 0 && (
        <div className="flex gap-4 mb-4 text-xs text-[#B0B0B0]">
          <span>Session total:</span>
          <span className="text-white font-medium">{formatTime(elapsedSeconds)}</span>
          <span>·</span>
          <span className="text-white font-medium">
            {storeTotalCalories +
              Math.round(
                estimateCalories(
                  exercise,
                  totalRepsDisplay,
                  exerciseElapsedSeconds,
                  formScore,
                  personalization,
                ),
              )}{" "}
            kcal
          </span>
          <span>·</span>
          <span className="text-[#00D084] font-medium">{storeCompletedExercises.length} done</span>
        </div>
      )}

      {/* Live feedback */}
      {status === "active" && feedback.length > 0 && (
        <div className="w-full max-w-lg space-y-2 mb-6">
          {(personalization.fitnessLevel === "beginner" ? feedback.slice(0, 1) : feedback).map(
            (f, i) => (
              <FeedbackCard key={f.message} severity={f.severity} message={f.message} index={i} />
            ),
          )}
        </div>
      )}

      {/* Action buttons */}
      {status !== "transitioning" && (
        <div className="flex gap-4 flex-wrap justify-center">
          {status === "idle" && !isCountingDown && (
            <button
              onClick={() => { voiceCoach.prime(); setIsCountingDown(true); }}
              disabled={isModelLoading}
              className="px-8 py-3 rounded-full bg-[#00D084] text-black font-bold text-lg hover:bg-[#00B870] hover:scale-105 active:scale-95 transition-all duration-200 shadow-[0_0_30px_-8px_#00D084] disabled:opacity-50 disabled:cursor-not-allowed disabled:shadow-none disabled:scale-100"
            >
              {isModelLoading
                ? "Loading AI…"
                : urlQueue.length > 0
                  ? "Start Routine"
                  : "Start Workout"}
            </button>
          )}

          {status === "active" && (
            <>
              <button
                onClick={handlePause}
                className="px-6 py-3 rounded-full bg-transparent border border-[#2A2A2A] text-[#B0B0B0] font-medium text-lg hover:border-yellow-500 hover:text-yellow-400 hover:scale-105 active:scale-95 transition-all duration-200"
              >
                Pause
              </button>
              <button
                onClick={handleFinish}
                disabled={isSaving}
                className="px-8 py-3 rounded-full bg-[#00D084] text-black font-bold text-lg hover:bg-[#00B870] hover:scale-105 active:scale-95 transition-all duration-200 shadow-[0_0_30px_-8px_#00D084] disabled:opacity-60 disabled:shadow-none disabled:scale-100"
              >
                {isSaving
                  ? "Saving…"
                  : exerciseQueue.length > 0
                    ? `Finish & Next: ${exerciseQueue[0].label}`
                    : "Finish & Save"}
              </button>
              <button
                onClick={handleNewWorkout}
                className="px-6 py-3 rounded-full bg-transparent border border-[#2A2A2A] text-[#B0B0B0] font-medium text-lg hover:border-red-500 hover:text-red-400 hover:scale-105 active:scale-95 transition-all duration-200"
              >
                Cancel
              </button>
            </>
          )}

          {status === "paused" && (
            <>
              <button
                onClick={handleResume}
                className="px-8 py-3 rounded-full bg-[#00D084] text-black font-bold text-lg hover:bg-[#00B870] hover:scale-105 active:scale-95 transition-all duration-200 shadow-[0_0_30px_-8px_#00D084]"
              >
                Resume
              </button>
              <button
                onClick={handleFinish}
                disabled={isSaving}
                className="px-6 py-3 rounded-full bg-transparent border border-[#2A2A2A] text-white font-medium text-lg hover:border-[#00D084] hover:scale-105 active:scale-95 transition-all duration-200 disabled:opacity-60 disabled:scale-100"
              >
                {isSaving
                  ? "Saving…"
                  : exerciseQueue.length > 0
                    ? "Next Exercise"
                    : "Finish & Save"}
              </button>
              <button
                onClick={handleNewWorkout}
                className="px-6 py-3 rounded-full bg-transparent border border-[#2A2A2A] text-[#B0B0B0] font-medium text-lg hover:border-red-500 hover:text-red-400 hover:scale-105 active:scale-95 transition-all duration-200"
              >
                Discard
              </button>
            </>
          )}

          {status === "finished" && (
            <button
              onClick={handleNewWorkout}
              className="px-8 py-3 rounded-full bg-[#1A1A1A] border border-[#2A2A2A] text-white font-bold text-lg hover:border-[#00D084] hover:scale-105 active:scale-95 transition-all duration-200"
            >
              New Workout
            </button>
          )}
        </div>
      )}
    </div>
  );
}

// ── CSS keyframes (injected once, GPU-composited transforms only) ──────────────
function WorkoutStyles() {
  return (
    <style>{`
      @keyframes formai-webcam-glow {
        0%, 100% {
          box-shadow: 0 0 20px -4px rgba(0,208,132,0.28), 0 0 60px -20px rgba(0,208,132,0.10);
        }
        50% {
          box-shadow: 0 0 38px -4px rgba(0,208,132,0.55), 0 0 90px -20px rgba(0,208,132,0.25);
        }
      }
      .formai-active-glow {
        animation: formai-webcam-glow 2.8s ease-in-out infinite;
      }
      @keyframes formai-rep-pulse {
        0%   { transform: scale(1); }
        35%  { transform: scale(1.3); filter: drop-shadow(0 0 8px rgba(0,208,132,0.9)); }
        65%  { transform: scale(0.96); }
        100% { transform: scale(1); filter: drop-shadow(0 0 0px transparent); }
      }
      @keyframes formai-slide-in {
        from { transform: translateY(10px); opacity: 0; }
        to   { transform: translateY(0);    opacity: 1; }
      }
      @keyframes formai-scale-in {
        from { transform: scale(0.82); opacity: 0; }
        to   { transform: scale(1);    opacity: 1; }
      }
      @keyframes formai-fade-in {
        from { opacity: 0; }
        to   { opacity: 1; }
      }
      @keyframes formai-dot-pulse {
        0%, 100% { opacity: 1;   transform: scale(1);    }
        50%       { opacity: 0.3; transform: scale(0.65); }
      }
      @keyframes formai-shimmer {
        0%   { transform: translateX(-150%); }
        100% { transform: translateX(350%);  }
      }
      @keyframes formai-countdown-pop {
        0%   { transform: scale(1.75) translateY(-6px); opacity: 0; }
        42%  { transform: scale(0.92) translateY(0);    opacity: 1; }
        72%  { transform: scale(1.06);                              }
        100% { transform: scale(1);                     opacity: 1; }
      }
      @keyframes formai-go-pop {
        0%   { transform: scale(0.4);  opacity: 0; }
        55%  { transform: scale(1.12); opacity: 1; }
        78%  { transform: scale(0.97);             }
        100% { transform: scale(1);    opacity: 1; }
      }
      @keyframes formai-stagger-in {
        from { transform: translateY(16px); opacity: 0; }
        to   { transform: translateY(0);    opacity: 1; }
      }
      @keyframes formai-pause-pulse {
        0%, 100% { opacity: 0.7; transform: scale(1);    }
        50%       { opacity: 1;   transform: scale(1.1);  }
      }
    `}</style>
  );
}

// ── CountdownOverlay ──────────────────────────────────────────────────────────
type CountdownPhase = "ready" | 3 | 2 | 1 | "go";
const COUNTDOWN_SEQUENCE: Array<{ phase: CountdownPhase; duration: number }> = [
  { phase: "ready", duration: 1100 },
  { phase: 3, duration: 800 },
  { phase: 2, duration: 800 },
  { phase: 1, duration: 800 },
  { phase: "go", duration: 680 },
];
const COUNTDOWN_PHASES: CountdownPhase[] = ["ready", 3, 2, 1, "go"];

function CountdownOverlay({
  onComplete,
  onGo,
}: {
  onComplete: () => void;
  onGo?: () => void;
}) {
  const [phase, setPhase] = useState<CountdownPhase>("ready");
  const [animKey, setAnimKey] = useState(0);

  useEffect(() => {
    let idx = 0;
    let tid: ReturnType<typeof setTimeout>;

    function advance() {
      if (idx >= COUNTDOWN_SEQUENCE.length) {
        onComplete();
        return;
      }
      const { phase: p, duration } = COUNTDOWN_SEQUENCE[idx++];
      setPhase(p);
      setAnimKey((k) => k + 1);
      if (p === "go" && onGo) onGo();
      tid = setTimeout(advance, duration);
    }

    advance();
    return () => clearTimeout(tid);
  }, [onComplete, onGo]);

  const currentIdx = COUNTDOWN_PHASES.indexOf(phase);
  const isNumber = typeof phase === "number";
  const isGo = phase === "go";
  const isReady = phase === "ready";

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black/78 backdrop-blur-sm"
      style={{ animation: "formai-fade-in 0.3s ease-out" }}
    >
      {/* Subtle AI grid */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          backgroundImage:
            "linear-gradient(rgba(0,208,132,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(0,208,132,0.03) 1px, transparent 1px)",
          backgroundSize: "56px 56px",
        }}
      />

      {/* Phase content */}
      <div key={animKey} className="flex flex-col items-center relative z-10">
        {isReady && (
          <div
            className="text-center"
            style={{ animation: "formai-scale-in 0.4s cubic-bezier(0.34,1.56,0.64,1)" }}
          >
            <p
              style={{
                color: "#00D084",
                fontSize: "12px",
                letterSpacing: "0.22em",
                textTransform: "uppercase",
                marginBottom: "18px",
                opacity: 0.85,
              }}
            >
              ◉ AI Tracking Active
            </p>
            <p style={{ color: "#F5F5F5", fontSize: "52px", fontWeight: 800, lineHeight: 1 }}>
              Get Ready
            </p>
            <p style={{ color: "#B0B0B0", fontSize: "14px", marginTop: "14px" }}>
              Prepare your starting position
            </p>
          </div>
        )}

        {isNumber && (
          <div
            style={{
              color: "#00D084",
              fontSize: "clamp(120px, 22vw, 168px)",
              fontWeight: 900,
              lineHeight: 1,
              fontVariantNumeric: "tabular-nums",
              textShadow: "0 0 40px rgba(0,208,132,0.85), 0 0 100px rgba(0,208,132,0.35)",
              animation: "formai-countdown-pop 0.8s cubic-bezier(0.34,1.56,0.64,1) forwards",
            }}
          >
            {phase}
          </div>
        )}

        {isGo && (
          <div
            className="text-center"
            style={{ animation: "formai-go-pop 0.5s cubic-bezier(0.34,1.56,0.64,1) forwards" }}
          >
            <p
              style={{
                color: "#00D084",
                fontSize: "clamp(48px, 9vw, 68px)",
                fontWeight: 900,
                textShadow: "0 0 40px rgba(0,208,132,0.85), 0 0 80px rgba(0,208,132,0.4)",
              }}
            >
              Let's Go!
            </p>
          </div>
        )}
      </div>

      {/* Progress dots */}
      <div className="absolute bottom-12 flex gap-2.5 z-10">
        {COUNTDOWN_PHASES.map((_, i) => (
          <div
            key={i}
            style={{
              width: "6px",
              height: "6px",
              borderRadius: "9999px",
              background: i <= currentIdx ? "#00D084" : "#2A2A2A",
              transition: "background 0.25s ease",
              boxShadow: i <= currentIdx ? "0 0 6px rgba(0,208,132,0.6)" : "none",
            }}
          />
        ))}
      </div>
    </div>
  );
}

// ── AIStatusBar ───────────────────────────────────────────────────────────────
function AIStatusBar({
  isMuted,
  onToggleMute,
}: {
  isMuted: boolean;
  onToggleMute: () => void;
}) {
  return (
    <div
      className="flex items-center gap-2 mb-3"
      style={{ animation: "formai-slide-in 0.4s ease-out" }}
    >
      {/* Tracking + coach status pill */}
      <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#00D084]/10 border border-[#00D084]/25 text-[#00D084] text-xs font-medium">
        <div
          className="w-1.5 h-1.5 rounded-full bg-[#00D084]"
          style={
            isMuted
              ? { opacity: 0.4 }
              : { animation: "formai-dot-pulse 1.4s ease-in-out infinite" }
          }
        />
        AI Coach {isMuted ? "Muted" : "Active"}
      </div>

      {/* Mute / unmute toggle */}
      <button
        onClick={onToggleMute}
        aria-label={isMuted ? "Unmute AI voice coach" : "Mute AI voice coach"}
        title={isMuted ? "Unmute AI Coach" : "Mute AI Coach"}
        className={`w-7 h-7 rounded-full flex items-center justify-center border transition-all duration-200 hover:scale-110 active:scale-95 ${
          isMuted
            ? "bg-[#1A1A1A] border-[#2A2A2A] text-[#555] hover:border-[#00D084] hover:text-[#00D084]"
            : "bg-[#00D084]/10 border-[#00D084]/25 text-[#00D084] hover:bg-[#00D084]/20"
        }`}
      >
        {isMuted ? <VolumeX size={13} /> : <Volume2 size={13} />}
      </button>
    </div>
  );
}

// ── AILoadingOverlay ──────────────────────────────────────────────────────────
function AILoadingOverlay({ isModelLoading }: { isModelLoading: boolean }) {
  if (!isModelLoading) return null;
  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/82 backdrop-blur-sm">
      {/* Spinner with inner dot */}
      <div className="relative w-16 h-16 mb-5">
        <div className="absolute inset-0 rounded-full border border-[#00D084]/18" />
        <div className="absolute inset-0 rounded-full border-2 border-t-[#00D084] border-r-[#00D084]/25 border-b-transparent border-l-transparent animate-spin" />
        <div className="absolute inset-3 rounded-full border border-[#00D084]/12" />
        <div className="absolute inset-0 flex items-center justify-center">
          <div
            className="w-2 h-2 rounded-full bg-[#00D084]"
            style={{ animation: "formai-dot-pulse 1s ease-in-out infinite" }}
          />
        </div>
      </div>
      <p className="text-[#00D084] text-sm font-semibold mb-1 tracking-wide">
        Initializing AI Tracking
      </p>
      <p className="text-[#B0B0B0] text-xs mb-5">Calibrating pose detection model…</p>
      {/* Shimmer bar */}
      <div
        className="overflow-hidden rounded-full"
        style={{ width: "160px", height: "2px", background: "#1E1E1E" }}
      >
        <div
          style={{
            height: "100%",
            width: "40%",
            background: "linear-gradient(90deg, transparent, #00D084, transparent)",
            borderRadius: "9999px",
            animation: "formai-shimmer 1.6s linear infinite",
          }}
        />
      </div>
    </div>
  );
}

// ── PauseOverlay ──────────────────────────────────────────────────────────────
function PauseOverlay() {
  return (
    <div
      className="absolute inset-0 flex flex-col items-center justify-center backdrop-blur-[3px] bg-black/55 pointer-events-none"
      style={{ animation: "formai-fade-in 0.35s ease-out" }}
    >
      <div className="text-center">
        <div
          className="text-5xl mb-4"
          style={{ animation: "formai-pause-pulse 2.5s ease-in-out infinite" }}
        >
          ⏸
        </div>
        <p className="text-white text-xl font-bold mb-1">Paused</p>
        <p className="text-[#B0B0B0] text-sm">Click Resume to continue</p>
      </div>
    </div>
  );
}

// ── AnimatedRepCounter ────────────────────────────────────────────────────────
function AnimatedRepCounter({
  label,
  value,
  color,
}: {
  label: string;
  value: number;
  color: string;
}) {
  return (
    <div className="bg-[#1A1A1A] border border-[#2A2A2A] rounded-2xl p-4 text-center">
      <p className="text-[#B0B0B0] text-xs mb-1">{label}</p>
      <p
        key={value}
        className="text-3xl font-bold inline-block"
        style={{
          color,
          animation:
            value > 0 ? "formai-rep-pulse 0.45s cubic-bezier(0.34,1.56,0.64,1)" : undefined,
        }}
      >
        {value}
      </p>
    </div>
  );
}

// ── FeedbackCard ──────────────────────────────────────────────────────────────
function FeedbackCard({
  severity,
  message,
  index,
}: {
  severity: string;
  message: string;
  index: number;
}) {
  return (
    <div
      className={`flex items-start gap-2 rounded-lg px-4 py-2 text-sm ${
        severity === "error"
          ? "bg-red-500/10 border border-red-500/30 text-red-400"
          : "bg-yellow-500/10 border border-yellow-500/30 text-yellow-400"
      }`}
      style={{
        animation: "formai-slide-in 0.35s ease-out both",
        animationDelay: `${index * 0.07}s`,
      }}
    >
      <span className="mt-px">{severity === "error" ? "⚠" : "💡"}</span>
      {message}
    </div>
  );
}

// ── CountUpNumber ─────────────────────────────────────────────────────────────
function CountUpNumber({
  target,
  suffix = "",
  duration = 1100,
}: {
  target: number;
  suffix?: string;
  duration?: number;
}) {
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    if (target === 0) {
      setDisplay(0);
      return;
    }
    const startTime = Date.now();
    let rafId: number;

    function tick() {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / duration, 1);
      // ease-out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(target * eased));
      if (progress < 1) rafId = requestAnimationFrame(tick);
    }

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [target, duration]);

  return (
    <>
      {display}
      {suffix}
    </>
  );
}

// ── RoutineProgressHeader ─────────────────────────────────────────────────────
function RoutineProgressHeader({
  routineName,
  currentIndex,
  totalCount,
  nextExercise,
  progressPct,
  status,
}: {
  routineName: string;
  currentIndex: number;
  totalCount: number;
  nextExercise: ExerciseQueueItem | null;
  progressPct: number;
  status: WorkoutStatus;
}) {
  return (
    <div className="w-full max-w-lg mb-6 rounded-2xl border border-[#2A2A2A] bg-[#1A1A1A] p-4">
      <div className="flex items-center justify-between mb-2">
        <div>
          <p className="text-xs text-[#B0B0B0] uppercase tracking-wider">{routineName}</p>
          <p className="text-sm font-semibold text-[#F5F5F5]">
            Exercise {currentIndex + 1} of {totalCount}
          </p>
        </div>
        {nextExercise && status === "active" && (
          <div className="text-right">
            <p className="text-[10px] text-[#B0B0B0]">Next up</p>
            <p className="text-sm font-medium text-[#00D084]">{nextExercise.label} →</p>
          </div>
        )}
      </div>
      <div className="h-1.5 bg-[#2A2A2A] rounded-full overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-700"
          style={{
            width: `${progressPct}%`,
            background: "linear-gradient(90deg, #00D084, #00FFB2)",
            boxShadow: progressPct > 0 ? "0 0 8px rgba(0,208,132,0.5)" : "none",
          }}
        />
      </div>
      <p className="text-[10px] text-[#B0B0B0] mt-1 text-right">{progressPct}% complete</p>
    </div>
  );
}

// ── ExerciseTransitionScreen ──────────────────────────────────────────────────
const TRANSITION_MESSAGES = [
  "Keep the momentum going!",
  "You're crushing it — stay focused.",
  "Great work. Next challenge incoming.",
  "AI tracking continuing seamlessly.",
  "Rest up. Next round starts now.",
  "Solid set. Push through the next one.",
];

function ExerciseTransitionScreen({
  transition,
  isSaving,
  onContinue,
  onSkipFinish,
  onDiscard,
  formatTime,
}: {
  transition: TransitionState;
  isSaving: boolean;
  onContinue: () => void;
  onSkipFinish: () => void;
  onDiscard: () => void;
  formatTime: (s: number) => string;
}) {
  const formColor =
    transition.completedFormScore >= 80
      ? "#00D084"
      : transition.completedFormScore >= 60
        ? "#F59E0B"
        : "#EF4444";

  const message = TRANSITION_MESSAGES[Math.floor(Math.random() * TRANSITION_MESSAGES.length)];

  return (
    <div
      className="w-full max-w-md mx-auto mb-8"
      style={{ animation: "formai-slide-in 0.45s ease-out" }}
    >
      {/* Completed card */}
      <div
        className="rounded-2xl border border-[#00D084]/35 bg-[#00D084]/5 p-6 mb-4 text-center"
        style={{ animation: "formai-scale-in 0.4s cubic-bezier(0.34,1.56,0.64,1)" }}
      >
        <div className="flex items-center justify-center gap-2 mb-2">
          <span
            className="text-[#00D084] text-lg font-bold"
            style={{ textShadow: "0 0 12px rgba(0,208,132,0.7)" }}
          >
            ✓
          </span>
          <p className="text-[#00D084] text-xs uppercase tracking-widest font-semibold">
            Exercise Complete
          </p>
        </div>
        <p className="text-2xl font-bold text-white mb-5">{transition.completedLabel}</p>
        <div className="flex justify-center gap-8">
          {[
            {
              label: "Reps",
              val: transition.completedReps.toString(),
              color: "#00D084",
              delay: 0.08,
            },
            {
              label: "Form",
              val: `${transition.completedFormScore}%`,
              color: formColor,
              delay: 0.16,
            },
            {
              label: "Time",
              val: formatTime(transition.completedDuration),
              color: "#F5F5F5",
              delay: 0.24,
            },
          ].map(({ label, val, color, delay }) => (
            <div
              key={label}
              style={{ animation: `formai-stagger-in 0.4s ease-out ${delay}s both` }}
            >
              <p className="text-[#B0B0B0] text-xs mb-1">{label}</p>
              <p className="text-3xl font-bold" style={{ color }}>
                {val}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Motivational message */}
      <p
        className="text-center text-[#B0B0B0] text-sm mb-4"
        style={{ animation: "formai-fade-in 0.6s ease-out 0.3s both" }}
      >
        {message}
      </p>

      {/* Next exercise card */}
      <div
        className="rounded-2xl border border-[#2A2A2A] bg-[#1A1A1A] p-6 mb-6 text-center"
        style={{ animation: "formai-slide-in 0.5s ease-out 0.18s both" }}
      >
        <p className="text-[#B0B0B0] text-xs uppercase tracking-widest mb-2">Next Exercise</p>
        <p className="text-3xl font-bold text-white mb-1">{transition.next.label}</p>
        <p className="text-[#B0B0B0] text-xs">AI tracking will resume automatically</p>
      </div>

      {/* Actions */}
      <div
        className="flex gap-3 flex-col"
        style={{ animation: "formai-fade-in 0.5s ease-out 0.35s both" }}
      >
        <button
          onClick={onContinue}
          disabled={isSaving}
          className="w-full py-4 rounded-full bg-[#00D084] text-black font-bold text-lg hover:bg-[#00B870] hover:scale-[1.02] active:scale-[0.98] transition-all duration-200 shadow-[0_0_28px_-8px_#00D084] disabled:opacity-60 disabled:scale-100 disabled:shadow-none"
        >
          Continue to {transition.next.label}
        </button>
        <button
          onClick={onSkipFinish}
          disabled={isSaving}
          className="w-full py-3 rounded-full bg-transparent border border-[#2A2A2A] text-[#B0B0B0] font-medium hover:border-[#00D084] hover:text-white hover:scale-[1.01] active:scale-[0.99] transition-all duration-200 disabled:opacity-60"
        >
          {isSaving ? "Saving…" : "End Session Here"}
        </button>
        <button
          onClick={onDiscard}
          className="w-full py-2 text-sm text-[#555] hover:text-red-400 transition-colors duration-200"
        >
          Discard Workout
        </button>
      </div>
    </div>
  );
}

// ── FinishedOverlay ───────────────────────────────────────────────────────────
function getAchievementLabel(score: number): string {
  if (score >= 90) return "Perfect Form";
  if (score >= 80) return "Great Session";
  if (score >= 70) return "Good Work";
  if (score >= 60) return "Keep Training";
  return "Push Harder";
}

function FinishedOverlay({
  finalStats,
  exercise,
  formatTime,
  savedFormColor,
}: {
  finalStats: FinalStats;
  exercise: ExerciseType;
  formatTime: (s: number) => string;
  savedFormColor: string;
}) {
  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/88 overflow-y-auto py-4">
      {/* Header */}
      <div style={{ animation: "formai-stagger-in 0.4s ease-out both" }}>
        <p className="text-[#B0B0B0] text-sm mb-1 uppercase tracking-wider text-center">
          {finalStats.isRoutine
            ? `${finalStats.completedExercises.length} Exercises Complete`
            : "Session Complete"}
        </p>
      </div>

      {finalStats.isRoutine ? (
        <>
          {finalStats.routineName && (
            <p
              className="text-[#00D084] text-lg font-semibold mb-4 text-center"
              style={{
                animation: "formai-stagger-in 0.4s ease-out 0.08s both",
                textShadow: "0 0 20px rgba(0,208,132,0.4)",
              }}
            >
              {finalStats.routineName}
            </p>
          )}
          <div className="flex gap-6 text-center mb-5">
            {[
              {
                label: "Total Time",
                val: formatTime(finalStats.durationSeconds),
                color: "#F5F5F5",
                delay: 0.14,
              },
              {
                label: "Calories",
                val: `${finalStats.totalCalories}`,
                color: "#F5F5F5",
                suffix: " kcal",
                delay: 0.22,
              },
              { label: "Total Reps", val: finalStats.totalReps, color: "#00D084", delay: 0.3 },
            ].map(({ label, val, color, delay, suffix }) => (
              <div
                key={label}
                style={{ animation: `formai-stagger-in 0.4s ease-out ${delay}s both` }}
              >
                <p className="text-[#B0B0B0] text-xs mb-1">{label}</p>
                <p className="text-2xl font-bold" style={{ color }}>
                  {typeof val === "number" ? (
                    <CountUpNumber target={val} suffix={suffix ?? ""} />
                  ) : (
                    val
                  )}
                </p>
              </div>
            ))}
          </div>
          {/* Per-exercise breakdown */}
          <div className="w-full max-w-[360px] space-y-1.5 px-4">
            {finalStats.completedExercises.map((ex, i) => (
              <div
                key={i}
                className="flex items-center justify-between text-xs bg-[#1A1A1A] rounded-lg px-3 py-2"
                style={{ animation: `formai-stagger-in 0.35s ease-out ${0.35 + i * 0.06}s both` }}
              >
                <span className="text-[#00D084] font-bold mr-2">✓</span>
                <span className="text-white flex-1">{ex.exerciseLabel}</span>
                <span className="text-[#B0B0B0]">{ex.reps} reps</span>
                <span className="text-[#B0B0B0] ml-2">· {ex.formScore}%</span>
              </div>
            ))}
          </div>
        </>
      ) : (
        <>
          {/* Big rep count */}
          <p
            className="text-[#00D084] font-bold"
            style={{
              fontSize: "clamp(56px, 12vw, 80px)",
              animation: "formai-scale-in 0.5s cubic-bezier(0.34,1.56,0.64,1) 0.06s both",
              textShadow: "0 0 30px rgba(0,208,132,0.5)",
            }}
          >
            <CountUpNumber target={finalStats.reps} />
          </p>
          <p
            className="text-white text-xl mb-1"
            style={{ animation: "formai-fade-in 0.4s ease-out 0.18s both" }}
          >
            {exercise === "plank" ? "seconds held" : "reps"}
          </p>

          {/* Achievement label */}
          <p
            className="text-xs font-semibold uppercase tracking-widest mb-5 px-3 py-1 rounded-full border"
            style={{
              color: savedFormColor,
              borderColor: savedFormColor + "40",
              background: savedFormColor + "12",
              animation: "formai-slide-in 0.4s ease-out 0.26s both",
            }}
          >
            {getAchievementLabel(finalStats.savedFormScore)}
          </p>

          <div className="flex gap-6 text-center">
            {[
              {
                label: "Form Score",
                val: finalStats.savedFormScore,
                color: savedFormColor,
                suffix: "%",
                delay: 0.2,
              },
              {
                label: "Calories",
                val: finalStats.calories,
                color: "#F5F5F5",
                suffix: " kcal",
                delay: 0.28,
              },
            ].map(({ label, val, color, suffix, delay }) => (
              <div
                key={label}
                style={{ animation: `formai-stagger-in 0.4s ease-out ${delay}s both` }}
              >
                <p className="text-[#B0B0B0] text-xs mb-1">{label}</p>
                <p className="text-2xl font-bold" style={{ color }}>
                  <CountUpNumber target={val} suffix={suffix} />
                </p>
              </div>
            ))}
            <div style={{ animation: "formai-stagger-in 0.4s ease-out 0.36s both" }}>
              <p className="text-[#B0B0B0] text-xs mb-1">Duration</p>
              <p className="text-2xl font-bold text-white">
                {formatDuration(finalStats.durationSeconds)}
              </p>
            </div>
          </div>
          <p
            className="mt-3 text-xs text-[#555]"
            style={{ animation: "formai-fade-in 0.4s ease-out 0.45s both" }}
          >
            Completion: {finalStats.completionPct}%
          </p>
        </>
      )}
    </div>
  );
}

// ── PersonalizationBanner ─────────────────────────────────────────────────────
function PersonalizationBanner({
  config,
  hasProfile,
}: {
  config: PersonalizationConfig;
  hasProfile: boolean;
}) {
  const levelLabel = {
    beginner: "Beginner Friendly",
    intermediate: "Standard Mode",
    advanced: "Advanced Mode",
  }[config.fitnessLevel];

  const goalLabel = {
    fat_loss: "Fat Loss",
    muscle_gain: "Muscle Gain",
    endurance: "Endurance",
    general_fitness: "General Fitness",
  }[config.fitnessGoal];

  if (!hasProfile) {
    return (
      <p className="text-[10px] text-[#555] mb-4">
        Generic profile —{" "}
        <a
          href="/fitness-profile"
          className="text-[#00D084]/60 hover:text-[#00D084] transition-colors"
        >
          set up your Fitness Profile
        </a>{" "}
        for personalized calories &amp; scoring
      </p>
    );
  }

  return (
    <div className="flex flex-wrap items-center justify-center gap-2 mb-4">
      <span className="text-[10px] px-2.5 py-1 rounded-full bg-[#1A1A1A] border border-[#2A2A2A] text-[#B0B0B0]">
        {config.weightKg}kg · Personalized calories
      </span>
      <span className="text-[10px] px-2.5 py-1 rounded-full bg-[#00D084]/10 border border-[#00D084]/20 text-[#00D084]">
        {levelLabel}
      </span>
      <span className="text-[10px] px-2.5 py-1 rounded-full bg-[#1A1A1A] border border-[#2A2A2A] text-[#B0B0B0]">
        {goalLabel} Focus
      </span>
    </div>
  );
}

// ── StatCard ──────────────────────────────────────────────────────────────────
function StatCard({ label, value, color }: { label: string; value: string; color: string }) {
  return (
    <div className="bg-[#1A1A1A] border border-[#2A2A2A] rounded-2xl p-4 text-center">
      <p className="text-[#B0B0B0] text-xs mb-1">{label}</p>
      <p className="text-3xl font-bold" style={{ color }}>
        {value}
      </p>
    </div>
  );
}

// ── DebugPanel ────────────────────────────────────────────────────────────────
function DebugPanel({
  exercise,
  fitnessProfile,
  personalization,
  debugInfo,
  angleLabel,
  chainLabels,
  reps,
  formScore,
  elapsedSeconds,
}: {
  exercise: ExerciseType;
  fitnessProfile: unknown;
  personalization: PersonalizationConfig;
  debugInfo: ReturnType<typeof usePoseDetection>["debugInfo"];
  angleLabel: string;
  chainLabels: { left: string; right: string };
  reps: number;
  formScore: number;
  elapsedSeconds: number;
}) {
  const t = EXERCISE_THRESHOLDS[exercise];
  const a = debugInfo?.smoothedAngle ?? 0;
  const t1Met = t?.t1.met(a) ?? false;
  const t2Met = t?.t2.met(a) ?? false;
  const eligible = debugInfo?.phase === t?.eligiblePhase;

  return (
    <div className="absolute top-8 right-2 z-10 bg-black/90 border border-[#2A2A2A] rounded-lg p-3 text-[11px] font-mono w-[270px] max-h-[90vh] overflow-y-auto space-y-1">
      <p className="text-[#00D084] font-bold tracking-widest text-[10px] mb-2">
        ▶ POSE DEBUG — {exercise.toUpperCase()}
      </p>

      <p className="text-[#B0B0B0] text-[9px] font-bold tracking-widest uppercase">
        PERSONALIZATION
      </p>
      <DebugRow
        label="Profile"
        value={fitnessProfile ? "LOADED" : "FALLBACK"}
        valueClass={fitnessProfile ? "text-[#00D084]" : "text-yellow-400"}
      />
      <DebugRow label="Weight" value={`${personalization.weightKg}kg`} valueClass="text-white" />
      <DebugRow label="Level" value={personalization.fitnessLevel} valueClass="text-sky-300" />
      <DebugRow
        label="Goal"
        value={personalization.fitnessGoal.replace(/_/g, " ")}
        valueClass="text-orange-300"
      />

      <div className="border-t border-[#2A2A2A] my-1" />
      <p className="text-[#B0B0B0] text-[9px] font-bold tracking-widest uppercase">FRAME</p>
      <DebugRow
        label="Status"
        value={debugInfo?.frameSkipped ? "SKIPPED" : "ACTIVE"}
        valueClass={debugInfo?.frameSkipped ? "text-red-400" : "text-[#00D084]"}
      />
      {debugInfo?.repBlockedReason && (
        <div className="text-[9px] text-orange-300 break-words leading-tight mt-0.5">
          {debugInfo.repBlockedReason}
        </div>
      )}

      <div className="border-t border-[#2A2A2A] my-1" />
      <p className="text-[#B0B0B0] text-[9px] font-bold tracking-widest uppercase">STATE MACHINE</p>
      <DebugRow label="Phase" value={debugInfo?.phase ?? "—"} valueClass="text-white" />
      <DebugRow
        label={chainLabels.left}
        value={debugInfo ? (debugInfo.leftVisible ? "OK" : "FAIL") : "—"}
        valueClass={debugInfo?.leftVisible ? "text-[#00D084]" : "text-red-400"}
      />
      <DebugRow
        label={chainLabels.right}
        value={debugInfo ? (debugInfo.rightVisible ? "OK" : "FAIL") : "—"}
        valueClass={debugInfo?.rightVisible ? "text-[#00D084]" : "text-red-400"}
      />
      <DebugRow
        label={
          exercise === "jumping-jacks"
            ? "Open frames"
            : exercise === "plank"
              ? "Good frames"
              : exercise === "mountain-climbers"
                ? "L driven frames"
                : exercise === "situps" || exercise === "shoulder-press"
                  ? "Up frames"
                  : exercise === "bicep-curl"
                    ? "Flexed frames"
                    : exercise === "burpees"
                      ? "Squat frames"
                      : "Down frames"
        }
        value={`${debugInfo?.counter1 ?? 0}/2`}
        valueClass="text-orange-400"
      />
      <DebugRow
        label={
          exercise === "jumping-jacks"
            ? "Closed frames"
            : exercise === "plank"
              ? "Bad frames"
              : exercise === "mountain-climbers"
                ? "R driven frames"
                : exercise === "situps" || exercise === "shoulder-press"
                  ? "Down frames"
                  : exercise === "bicep-curl"
                    ? "Extended frames"
                    : exercise === "burpees"
                      ? "Stand frames"
                      : "Up frames"
        }
        value={`${debugInfo?.counter2 ?? 0}/2`}
        valueClass="text-sky-400"
      />

      <div className="border-t border-[#2A2A2A] my-1" />
      <p className="text-[#B0B0B0] text-[9px] font-bold tracking-widest uppercase">ANGLES</p>
      <DebugRow
        label={angleLabel}
        value={
          debugInfo ? `${debugInfo.smoothedAngle}${exercise === "jumping-jacks" ? "×" : "°"}` : "—"
        }
        valueClass="text-yellow-300"
      />

      <div className="border-t border-[#2A2A2A] my-1" />
      <p className="text-[#B0B0B0] text-[9px] font-bold tracking-widest uppercase">CALIBRATION</p>
      {t && (
        <>
          <div className="flex gap-1 text-[8px] text-[#B0B0B0]/50 leading-tight mb-0.5">
            <span className="w-[28px]" />
            <span className="flex-1">condition</span>
            <span className="w-[30px] text-right">now</span>
            <span className="w-[36px] text-right">met?</span>
          </div>
          <CalibRow
            label={t.t1.label}
            condition={t.t1.condition}
            current={a}
            unit={t.unit}
            met={t1Met}
          />
          <CalibRow
            label={t.t2.label}
            condition={t.t2.condition}
            current={a}
            unit={t.unit}
            met={t2Met}
          />
          <DebugRow
            label="Rep eligible"
            value={
              eligible ? `YES (phase=${t.eligiblePhase})` : `NO (phase=${debugInfo?.phase ?? "?"})`
            }
            valueClass={eligible ? "text-[#00D084]" : "text-orange-400"}
          />
        </>
      )}

      <div className="border-t border-[#2A2A2A] my-1" />
      <p className="text-[#B0B0B0] text-[9px] font-bold tracking-widest uppercase">FILTERS</p>
      <DebugRow
        label="Avg visibility"
        value={debugInfo ? `${Math.round((debugInfo.keyVisibility ?? 0) * 100)}%` : "—"}
        valueClass={
          (debugInfo?.keyVisibility ?? 0) > 0.7
            ? "text-[#00D084]"
            : (debugInfo?.keyVisibility ?? 0) > 0.4
              ? "text-yellow-400"
              : "text-red-400"
        }
      />
      <DebugRow
        label="Spike filter"
        value={debugInfo?.spikeRejected ? "REJECTED" : "OK"}
        valueClass={debugInfo?.spikeRejected ? "text-red-400" : "text-[#00D084]"}
      />
      <DebugRow
        label="Spike consecutive"
        value={`${debugInfo?.spikeConsecutive ?? 0}/2`}
        valueClass={(debugInfo?.spikeConsecutive ?? 0) >= 2 ? "text-yellow-400" : "text-[#B0B0B0]"}
      />

      <div className="border-t border-[#2A2A2A] my-1" />
      <p className="text-[#B0B0B0] text-[9px] font-bold tracking-widest uppercase">
        JOINT VISIBILITY (threshold: 50%)
      </p>
      {debugInfo?.perJointVisibility ? (
        <div className="grid grid-cols-2 gap-x-3 gap-y-0.5 mt-1">
          {debugInfo.perJointVisibility.map(({ index, name, vis }) => {
            const pct = Math.round(vis * 100);
            const color =
              pct >= 70 ? "text-[#00D084]" : pct >= 50 ? "text-yellow-400" : "text-red-400";
            return (
              <div key={index} className="flex justify-between gap-1">
                <span className="text-[#B0B0B0] text-[9px]">{name}</span>
                <span className={`text-[9px] font-bold ${color}`}>{pct}%</span>
              </div>
            );
          })}
        </div>
      ) : (
        <p className="text-[#B0B0B0] text-[9px]">—</p>
      )}

      <div className="border-t border-[#2A2A2A] my-1" />
      <p className="text-[#B0B0B0] text-[9px] font-bold tracking-widest uppercase">GATING</p>
      <DebugRow
        label="Confidence"
        value={`${Math.round((debugInfo?.exerciseConfidence ?? 0) * 100)}%`}
        valueClass={
          (debugInfo?.exerciseConfidence ?? 0) >= 0.58 ? "text-[#00D084]" : "text-yellow-400"
        }
      />
      <DebugRow
        label="Gate"
        value={debugInfo?.gateActivated ? "OPEN" : "LOCKED"}
        valueClass={debugInfo?.gateActivated ? "text-[#00D084]" : "text-red-400"}
      />
      <DebugRow
        label="Activation"
        value={`${Math.round((debugInfo?.gateProgress ?? 0) * 100)}%`}
        valueClass="text-sky-300"
      />

      <div className="border-t border-[#2A2A2A] my-1" />
      <p className="text-[#B0B0B0] text-[9px] font-bold tracking-widest uppercase">
        METRICS PREVIEW
      </p>
      <DebugRow
        label="Est. calories"
        value={`${estimateCalories(exercise, reps, elapsedSeconds, formScore, personalization)} kcal`}
        valueClass="text-orange-300"
      />
      <DebugRow
        label="Completion"
        value={`${calcCompletionPct(exercise, reps, elapsedSeconds, formScore, personalization)}%`}
        valueClass="text-sky-300"
      />
      <DebugRow
        label="Calibrated score"
        value={`${calibrateFormScore(formScore, reps, personalization.fitnessLevel)}%`}
        valueClass="text-purple-300"
      />
    </div>
  );
}

function DebugRow({
  label,
  value,
  valueClass,
}: {
  label: string;
  value: string;
  valueClass: string;
}) {
  return (
    <div className="flex justify-between gap-4">
      <span className="text-[#B0B0B0]">{label}</span>
      <span className={valueClass}>{value}</span>
    </div>
  );
}

function CalibRow({
  label,
  condition,
  current,
  unit,
  met,
}: {
  label: string;
  condition: string;
  current: number;
  unit: string;
  met: boolean;
}) {
  const display =
    unit === "×" ? (Math.round(current * 100) / 100).toFixed(2) + unit : Math.round(current) + unit;
  return (
    <div className="flex items-center gap-1 text-[9px] leading-tight">
      <span className="text-white/80 w-[28px] shrink-0 font-bold">{label}</span>
      <span className="text-[#B0B0B0] flex-1">{condition}</span>
      <span className="text-yellow-300 w-[30px] text-right">{display}</span>
      <span className={`w-[36px] text-right font-bold ${met ? "text-[#00D084]" : "text-red-400"}`}>
        {met ? "TRUE" : "FALSE"}
      </span>
    </div>
  );
}
