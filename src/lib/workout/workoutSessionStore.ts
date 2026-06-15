import type { ExerciseType } from "@/lib/pose/types";

export type SessionStatus = "idle" | "active" | "paused" | "completed";

export interface CompletedExerciseStats {
  exercise: ExerciseType;
  exerciseLabel: string;
  reps: number;
  formScore: number;
  calories: number;
  durationSeconds: number;
  completedAt: number;
}

export interface ExerciseQueueItem {
  exercise: ExerciseType;
  label: string;
}

export interface WorkoutSessionSnapshot {
  status: SessionStatus;
  /** DB session ID — persisted so the component can restore and save on return. */
  sessionId: string | null;
  /** Total session elapsed time (all exercises). Store owns this clock. */
  elapsedSeconds: number;
  /** Elapsed time for the current exercise only — resets on advanceExercise. */
  exerciseElapsedSeconds: number;
  currentExercise: ExerciseType | null;
  exerciseLabel: string | null;
  currentExerciseIndex: number;
  totalExerciseCount: number;
  exerciseQueue: ExerciseQueueItem[];
  completedExercises: CompletedExerciseStats[];
  isRoutineMode: boolean;
  routineName: string | null;
  /** Live stats for the current exercise. */
  caloriesBurned: number;
  reps: number;
  formScore: number;
  /** Accumulated totals across all completed exercises in this session. */
  totalCalories: number;
  totalReps: number;
  lastSession: {
    exercise: string;
    routineName: string | null;
    durationSeconds: number;
    calories: number;
    reps: number;
    formScore: number;
    completedAt: number;
    exerciseCount: number;
    totalCalories: number;
  } | null;
}

const INITIAL: WorkoutSessionSnapshot = {
  status: "idle",
  sessionId: null,
  elapsedSeconds: 0,
  exerciseElapsedSeconds: 0,
  currentExercise: null,
  exerciseLabel: null,
  currentExerciseIndex: 0,
  totalExerciseCount: 1,
  exerciseQueue: [],
  completedExercises: [],
  isRoutineMode: false,
  routineName: null,
  caloriesBurned: 0,
  reps: 0,
  formScore: 0,
  totalCalories: 0,
  totalReps: 0,
  lastSession: null,
};

let _state: WorkoutSessionSnapshot = { ...INITIAL };
const _listeners = new Set<() => void>();
let _timerInterval: ReturnType<typeof setInterval> | null = null;

const STORAGE_KEY = "formai_active_session";
const SESSION_MAX_AGE_MS = 30 * 60 * 1000; // 30 min

function _notify(): void {
  for (const fn of _listeners) fn();
}

function _startTimer(): void {
  if (typeof window === "undefined") return;
  if (_timerInterval !== null) return; // idempotent
  _timerInterval = setInterval(() => {
    _state = {
      ..._state,
      elapsedSeconds: _state.elapsedSeconds + 1,
      exerciseElapsedSeconds: _state.exerciseElapsedSeconds + 1,
    };
    _persistToStorage();
    _notify();
  }, 1000);
}

function _stopTimer(): void {
  if (_timerInterval !== null) {
    clearInterval(_timerInterval);
    _timerInterval = null;
  }
}

function _persistToStorage(): void {
  if (typeof window === "undefined") return;
  if (_state.status === "idle" || _state.status === "completed") {
    try {
      sessionStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore storage errors
    }
    return;
  }
  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify({ ..._state, _persistedAt: Date.now() }));
  } catch {
    // ignore storage errors
  }
}

function _loadFromStorage(): void {
  if (typeof window === "undefined") return;
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return;
    const saved = JSON.parse(raw) as WorkoutSessionSnapshot & { _persistedAt?: number };
    const ageMs = Date.now() - (saved._persistedAt ?? 0);
    if (ageMs > SESSION_MAX_AGE_MS) {
      sessionStorage.removeItem(STORAGE_KEY);
      return;
    }
    // Add the gap so the timer reflects real time even while the tab was closed/navigating.
    const ageSeconds = Math.floor(ageMs / 1000);
    _state = {
      ...INITIAL,
      ...saved,
      elapsedSeconds: (saved.elapsedSeconds ?? 0) + ageSeconds,
      exerciseElapsedSeconds: (saved.exerciseElapsedSeconds ?? 0) + ageSeconds,
    };
    if (_state.status === "active") _startTimer();
  } catch {
    try {
      sessionStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore storage errors
    }
  }
}

// Restore any in-progress session on client module load.
if (typeof window !== "undefined") {
  _loadFromStorage();
}

// ── Public API ────────────────────────────────────────────────────────────────

/** Start a brand-new session (single exercise or first exercise of a routine). */
export function startSession(params: {
  sessionId: string;
  exercise: ExerciseType;
  exerciseLabel: string;
  exerciseQueue?: ExerciseQueueItem[];
  routineName?: string;
}): void {
  _stopTimer();
  const queue = params.exerciseQueue ?? [];
  _state = {
    ...INITIAL,
    status: "active",
    sessionId: params.sessionId,
    currentExercise: params.exercise,
    exerciseLabel: params.exerciseLabel,
    currentExerciseIndex: 0,
    totalExerciseCount: 1 + queue.length,
    exerciseQueue: queue,
    isRoutineMode: queue.length > 0,
    routineName: params.routineName ?? null,
    lastSession: _state.lastSession,
  };
  _startTimer();
  _persistToStorage();
  _notify();
}

/**
 * Advance to the next exercise in a routine.
 * Returns the next ExerciseQueueItem, or null if the queue is empty.
 */
export function advanceExercise(currentStats: CompletedExerciseStats): ExerciseQueueItem | null {
  const next = _state.exerciseQueue[0];
  if (!next) return null;
  _state = {
    ..._state,
    currentExercise: next.exercise,
    exerciseLabel: next.label,
    currentExerciseIndex: _state.currentExerciseIndex + 1,
    exerciseQueue: _state.exerciseQueue.slice(1),
    completedExercises: [..._state.completedExercises, currentStats],
    exerciseElapsedSeconds: 0,
    reps: 0,
    formScore: 0,
    caloriesBurned: 0,
    totalCalories: _state.totalCalories + currentStats.calories,
    totalReps: _state.totalReps + currentStats.reps,
    status: "active",
  };
  _startTimer();
  _persistToStorage();
  _notify();
  return next;
}

/** Patch live metrics during an active/paused session. */
export function updateSession(patch: Partial<WorkoutSessionSnapshot>): void {
  _state = { ..._state, ...patch };
  if (_state.status === "active") {
    _startTimer();
  } else {
    _stopTimer();
  }
  _persistToStorage();
  _notify();
}

/** Mark session completed and persist the summary card. */
export function endSession(summary: NonNullable<WorkoutSessionSnapshot["lastSession"]>): void {
  _stopTimer();
  _state = { ..._state, status: "completed", lastSession: summary };
  _persistToStorage();
  _notify();
}

/** Reset to idle, preserving the lastSession summary card. */
export function resetSession(): void {
  _stopTimer();
  _state = { ...INITIAL, lastSession: _state.lastSession };
  _persistToStorage();
  _notify();
}

export function subscribeWorkoutSession(onStoreChange: () => void): () => void {
  _listeners.add(onStoreChange);
  return () => {
    _listeners.delete(onStoreChange);
  };
}

export function getWorkoutSessionSnapshot(): WorkoutSessionSnapshot {
  return _state;
}
