import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link } from "@tanstack/react-router";
import {
  Sparkles,
  Play,
  RefreshCw,
  Clock,
  Flame,
  Heart,
  Zap,
  ChevronRight,
  Info,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import type { FitnessProfile, WorkoutSession } from "@/lib/supabase/types";
import type { DashboardStats } from "@/lib/api/user.functions";
import { generateRoutine } from "@/lib/routines/routine-generator";
import type { GeneratedRoutine, RoutineType } from "@/lib/routines/routine-types";

// ── Small helpers ─────────────────────────────────────────────────────────────

function Skeleton({ className }: { className?: string }) {
  return <div className={`animate-pulse rounded-md bg-[#2A2A2A] ${className ?? ""}`} />;
}

const ROUTINE_TYPE_COLORS: Record<RoutineType, { badge: string; glow: string }> = {
  Strength: {
    badge: "text-purple-400 bg-purple-400/10 border-purple-400/25",
    glow: "from-purple-500/20",
  },
  HIIT: {
    badge: "text-orange-400 bg-orange-400/10 border-orange-400/25",
    glow: "from-orange-500/20",
  },
  Core: {
    badge: "text-amber-400  bg-amber-400/10  border-amber-400/25",
    glow: "from-amber-500/20",
  },
  "Full Body": {
    badge: "text-blue-400  bg-blue-400/10   border-blue-400/25",
    glow: "from-blue-500/20",
  },
  Endurance: {
    badge: "text-cyan-400   bg-cyan-400/10   border-cyan-400/25",
    glow: "from-cyan-500/20",
  },
  Recovery: {
    badge: "text-[#00D084]  bg-[#00D084]/10  border-[#00D084]/25",
    glow: "from-[#00D084]/20",
  },
};

const INTENSITY_ICON: Record<"Low" | "Medium" | "High", React.ElementType> = {
  Low: Heart,
  Medium: Zap,
  High: Flame,
};

const INTENSITY_COLOR: Record<"Low" | "Medium" | "High", string> = {
  Low: "text-[#00D084]",
  Medium: "text-amber-400",
  High: "text-orange-400",
};

// ── Sub-components ────────────────────────────────────────────────────────────

function ExerciseChip({
  title,
  targetReps,
  isTimeBased,
  intensity,
  delay,
}: {
  title: string;
  targetReps: number;
  isTimeBased: boolean;
  intensity: "Low" | "Medium" | "High";
  delay: number;
}) {
  const Icon = INTENSITY_ICON[intensity];
  const repLabel = isTimeBased ? `${targetReps}s hold` : `${targetReps} reps`;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay, duration: 0.25 }}
      className="flex items-center gap-2 rounded-xl border border-[#2A2A2A] bg-[#0D0D0D] px-3 py-2.5 group hover:border-[#00D084]/30 transition-colors"
    >
      <Icon className={`h-3.5 w-3.5 shrink-0 ${INTENSITY_COLOR[intensity]}`} />
      <div className="min-w-0">
        <p className="text-xs font-semibold text-[#F5F5F5] truncate">{title}</p>
        <p className="text-[10px] text-[#B0B0B0]">{repLabel}</p>
      </div>
    </motion.div>
  );
}

function RoutineCard({ routine }: { routine: GeneratedRoutine }) {
  const colors = ROUTINE_TYPE_COLORS[routine.type];

  return (
    <motion.div
      key={routine.id}
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.35 }}
      className="relative rounded-2xl bg-[#1E1E1E] overflow-hidden"
    >
      {/* Gradient border — mirrors AIInsights style */}
      <div className="absolute inset-0 rounded-2xl p-px bg-gradient-to-br from-[#00D084]/40 via-[#00D084]/5 to-transparent">
        <div className="h-full w-full rounded-2xl bg-[#1E1E1E]" />
      </div>

      {/* Subtle type-coloured top glow */}
      <div
        className={`absolute top-0 left-0 right-0 h-32 opacity-10 bg-gradient-to-b ${colors.glow} to-transparent pointer-events-none rounded-t-2xl`}
      />

      <div className="relative p-6">
        {/* Header row */}
        <div className="flex items-start justify-between mb-4 gap-4">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap mb-1">
              {/* AI badge */}
              <span className="inline-flex items-center gap-1 text-[10px] font-bold tracking-wider rounded-md bg-[#00D084]/15 text-[#00D084] px-2 py-0.5">
                <Sparkles className="h-2.5 w-2.5" />
                AI ROUTINE
              </span>
              {/* Routine type */}
              <span
                className={`text-[10px] font-semibold px-2 py-0.5 rounded-md border ${colors.badge}`}
              >
                {routine.type}
              </span>
              {/* Goal focus */}
              <span className="text-[10px] text-[#B0B0B0] bg-[#1A1A1A] border border-[#2A2A2A] px-2 py-0.5 rounded-md">
                {routine.goalFocus}
              </span>
            </div>
            <h3 className="text-lg font-bold text-[#F5F5F5] mt-1">{routine.name}</h3>
          </div>

          {/* Difficulty badge */}
          <span className="shrink-0 text-xs font-medium text-[#B0B0B0] bg-[#2A2A2A] px-2.5 py-1 rounded-lg">
            {routine.difficulty}
          </span>
        </div>

        {/* Stats row */}
        <div className="flex items-center gap-4 mb-5 flex-wrap">
          <div className="flex items-center gap-1.5 text-sm">
            <Clock className="h-4 w-4 text-[#B0B0B0]" />
            <span className="text-[#F5F5F5] font-medium">{routine.totalEstimatedMinutes} min</span>
          </div>
          <div className="flex items-center gap-1.5 text-sm">
            <Flame className="h-4 w-4 text-orange-400" />
            <span className="text-[#F5F5F5] font-medium">
              ~{routine.totalEstimatedCalories} kcal
            </span>
          </div>
          <div className="flex items-center gap-1.5 text-sm">
            <Zap className="h-4 w-4 text-[#00D084]" />
            <span className="text-[#B0B0B0]">{routine.exercises.length} exercises</span>
          </div>
        </div>

        {/* Exercise chips grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5 gap-2 mb-5">
          {routine.exercises.map((ex, i) => (
            <ExerciseChip
              key={ex.exerciseId}
              title={ex.title}
              targetReps={ex.targetReps}
              isTimeBased={ex.isTimeBased}
              intensity={ex.intensity}
              delay={i * 0.06}
            />
          ))}
        </div>

        {/* AI reasoning */}
        <div className="flex items-start gap-2 rounded-xl bg-[#1A1A1A] border border-[#2A2A2A] px-4 py-3 mb-5">
          <Info className="h-3.5 w-3.5 text-[#00D084] mt-0.5 shrink-0" />
          <p className="text-xs text-[#B0B0B0] leading-relaxed">{routine.aiReasoning}</p>
        </div>

        {/* CTA row */}
        <div className="flex items-center gap-3 flex-wrap">
          <Button
            asChild
            className="h-10 bg-[#00D084] text-[#0D0D0D] hover:bg-[#00D084]/90 font-semibold shadow-[0_0_24px_-8px_#00D084] flex-1 sm:flex-none"
          >
            <Link
              to="/ai-workout"
              search={{
                exercise: routine.exercises[0]?.exerciseId,
                queue: undefined,
                routineName: undefined,
              }}
            >
              <Play className="h-4 w-4" />
              Start Routine
              <ChevronRight className="h-3.5 w-3.5 ml-0.5 opacity-70" />
            </Link>
          </Button>
        </div>
      </div>
    </motion.div>
  );
}

// ── Main component ────────────────────────────────────────────────────────────

interface Props {
  stats?: DashboardStats;
  sessions?: WorkoutSession[];
  fitnessProfile?: FitnessProfile | null;
  isLoading: boolean;
}

export default function AIRecommendedRoutine({
  stats,
  sessions,
  fitnessProfile,
  isLoading,
}: Props) {
  const [refreshSeed, setRefreshSeed] = useState(0);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Pure computation — no Supabase, no async. Stable unless deps change.
  const routine = useMemo(
    () => generateRoutine(fitnessProfile, stats, sessions ?? [], refreshSeed),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [
      fitnessProfile?.fitness_goal,
      fitnessProfile?.fitness_level,
      stats?.weeklyWorkouts,
      stats?.currentStreak,
      sessions,
      refreshSeed,
    ],
  );

  function handleRefresh() {
    setIsRefreshing(true);
    setRefreshSeed((s) => s + 1);
    setTimeout(() => setIsRefreshing(false), 400);
  }

  return (
    <motion.section
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5 }}
      aria-label="AI recommended routine"
    >
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-lg font-semibold text-[#F5F5F5]">AI Recommended Routine</h2>
          <p className="text-xs text-[#B0B0B0] mt-0.5">
            Personalised based on your goal, level, and recent activity
          </p>
        </div>
        <button
          onClick={handleRefresh}
          disabled={isLoading || isRefreshing}
          className="flex items-center gap-1.5 text-xs text-[#B0B0B0] hover:text-[#00D084] transition-colors disabled:opacity-40 bg-[#1A1A1A] border border-[#2A2A2A] hover:border-[#00D084]/30 rounded-lg px-3 py-1.5"
          aria-label="Refresh routine suggestion"
        >
          <motion.div
            animate={isRefreshing ? { rotate: 360 } : { rotate: 0 }}
            transition={{ duration: 0.4, ease: "easeInOut" }}
          >
            <RefreshCw className="h-3.5 w-3.5" />
          </motion.div>
          Refresh
        </button>
      </div>

      {isLoading ? (
        <div className="rounded-2xl border border-[#2A2A2A] bg-[#1E1E1E] p-6 space-y-4">
          <div className="flex items-center gap-3">
            <Skeleton className="h-5 w-20 rounded-md" />
            <Skeleton className="h-5 w-16 rounded-md" />
          </div>
          <Skeleton className="h-7 w-48" />
          <div className="flex gap-3">
            <Skeleton className="h-5 w-20" />
            <Skeleton className="h-5 w-20" />
          </div>
          <div className="grid grid-cols-3 gap-2">
            {Array.from({ length: 3 }).map((_, i) => (
              <Skeleton key={i} className="h-14 rounded-xl" />
            ))}
          </div>
          <Skeleton className="h-12 rounded-xl" />
          <Skeleton className="h-10 w-36 rounded-lg" />
        </div>
      ) : (
        <AnimatePresence mode="wait">
          <RoutineCard key={routine.id} routine={routine} />
        </AnimatePresence>
      )}
    </motion.section>
  );
}
