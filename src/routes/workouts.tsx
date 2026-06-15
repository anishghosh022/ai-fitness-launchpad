import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, useMemo, useEffect, useSyncExternalStore } from "react";
import { useQuery } from "@tanstack/react-query";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { useAuth } from "@/lib/auth/AuthProvider";
import { getRecentSessions } from "@/lib/api/workouts.functions";
import { getDashboardStats } from "@/lib/api/user.functions";
import { getFitnessProfile } from "@/lib/api/fitness-profile.functions";
import type { WorkoutSession } from "@/lib/supabase/types";
import type { WorkoutCategory, DifficultyLevel } from "@/lib/supabase/types";
import type { FitnessGoal, FitnessLevel } from "@/lib/supabase/types";
import type { ExerciseType } from "@/lib/pose/types";
import { motion } from "framer-motion";
import { formatWorkoutDate } from "@/lib/utils";
import { formatMinutes } from "@/lib/pose/metrics";
import {
  subscribeWorkoutSession,
  getWorkoutSessionSnapshot,
} from "@/lib/workout/workoutSessionStore";
import {
  Dumbbell,
  Flame,
  Activity,
  Heart,
  Wind,
  Sparkles,
  Zap,
  Play,
  Clock,
  TrendingUp,
  Target,
  Award,
  ChevronRight,
  Brain,
  Eye,
  CheckCircle2,
  Search,
  X,
} from "lucide-react";
import Sidebar from "@/components/dashboard/Sidebar";
import TopNavbar from "@/components/dashboard/TopNavbar";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";

export const Route = createFileRoute("/workouts")({
  head: () => ({
    meta: [
      { title: "Workouts — FORMAI" },
      {
        name: "description",
        content:
          "AI-powered workouts with real-time form analysis and personalized training programs.",
      },
    ],
  }),
  component: WorkoutsPage,
});

// ── Exercise metadata ─────────────────────────────────────────────────────────

interface AIExercise {
  id: ExerciseType;
  title: string;
  category: WorkoutCategory;
  /** Additional categories this exercise belongs to (for multi-category filtering). */
  tags: WorkoutCategory[];
  difficulty: DifficultyLevel;
  duration_minutes: number;
  calories_estimate: number;
  ai_focus: string;
  description: string;
  /** Static default AI pick — overridden at runtime by personalization goal. */
  is_ai_pick: boolean;
}

const AI_EXERCISES: AIExercise[] = [
  {
    id: "squats",
    title: "Squats",
    category: "Full Body",
    tags: [],
    difficulty: "Beginner",
    duration_minutes: 8,
    calories_estimate: 45,
    ai_focus: "Quad & Glute Strength",
    description: "Perfect your squat form with AI-guided knee-angle tracking and depth feedback.",
    is_ai_pick: true,
  },
  {
    id: "pushups",
    title: "Push-ups",
    category: "Strength",
    tags: [],
    difficulty: "Intermediate",
    duration_minutes: 6,
    calories_estimate: 35,
    ai_focus: "Chest & Triceps",
    description: "AI monitors elbow angle and hip alignment for flawless push-up form.",
    is_ai_pick: false,
  },
  {
    id: "lunges",
    title: "Lunges",
    category: "Full Body",
    tags: [],
    difficulty: "Intermediate",
    duration_minutes: 8,
    calories_estimate: 50,
    ai_focus: "Leg Power & Balance",
    description: "Alternating lunge detection with per-leg knee tracking to protect your joints.",
    is_ai_pick: false,
  },
  {
    id: "jumping-jacks",
    title: "Jumping Jacks",
    category: "HIIT",
    tags: ["Beginner"],
    difficulty: "Beginner",
    duration_minutes: 5,
    calories_estimate: 55,
    ai_focus: "Cardio & Coordination",
    description:
      "High-energy cardio with AI spread-ratio detection for full arm and leg extension.",
    is_ai_pick: true,
  },
  {
    id: "mountain-climbers",
    title: "Mountain Climbers",
    category: "HIIT",
    tags: [],
    difficulty: "Advanced",
    duration_minutes: 5,
    calories_estimate: 65,
    ai_focus: "Cardio & Core Stability",
    description: "Fast alternating knee-drive detection with independent per-leg rep counting.",
    is_ai_pick: false,
  },
  {
    id: "plank",
    title: "Plank",
    category: "Core",
    tags: ["Beginner"],
    difficulty: "Beginner",
    duration_minutes: 3,
    calories_estimate: 20,
    ai_focus: "Core Stability & Posture",
    description: "AI body-alignment monitoring with real-time hip-sag and pike detection.",
    is_ai_pick: true,
  },
  {
    id: "situps",
    title: "Sit-ups",
    category: "Core",
    tags: ["Beginner"],
    difficulty: "Beginner",
    duration_minutes: 7,
    calories_estimate: 40,
    ai_focus: "Abdominal Strength",
    description: "Full-range sit-up tracking using torso-angle measurement for complete ROM.",
    is_ai_pick: false,
  },
  {
    id: "shoulder-press",
    title: "Shoulder Press",
    category: "Strength",
    tags: [],
    difficulty: "Intermediate",
    duration_minutes: 6,
    calories_estimate: 30,
    ai_focus: "Shoulder & Arm Power",
    description: "Overhead press with bilateral symmetry check and full extension feedback.",
    is_ai_pick: false,
  },
  {
    id: "bicep-curl",
    title: "Bicep Curl",
    category: "Strength",
    tags: [],
    difficulty: "Beginner",
    duration_minutes: 6,
    calories_estimate: 25,
    ai_focus: "Bicep Isolation",
    description: "AI elbow-angle tracking with shoulder-drift swing detection.",
    is_ai_pick: false,
  },
  {
    id: "burpees",
    title: "Burpees",
    category: "HIIT",
    tags: ["Full Body"],
    difficulty: "Advanced",
    duration_minutes: 5,
    calories_estimate: 70,
    ai_focus: "Full-Body Power & Cardio",
    description:
      "Full-cycle burpee tracking via knee-angle state machine — rep counted only on full return to standing.",
    is_ai_pick: false,
  },
];

// Goal → preferred category order (index 0 = highest priority)
const GOAL_PRIORITY: Record<FitnessGoal, WorkoutCategory[]> = {
  fat_loss: ["HIIT", "Full Body", "Core", "Strength"],
  muscle_gain: ["Strength", "Full Body", "Core", "HIIT"],
  endurance: ["HIIT", "Full Body", "Core", "Strength"],
  general_fitness: ["Full Body", "Strength", "HIIT", "Core"],
};

// Level → preferred difficulty order
const LEVEL_DIFFICULTY: Record<FitnessLevel, DifficultyLevel[]> = {
  beginner: ["Beginner", "Intermediate", "Advanced"],
  intermediate: ["Intermediate", "Beginner", "Advanced"],
  advanced: ["Advanced", "Intermediate", "Beginner"],
};

// ── Visual metadata ───────────────────────────────────────────────────────────

const CATEGORY_META: Record<string, { icon: typeof Dumbbell; gradient: string }> = {
  Strength: { icon: Dumbbell, gradient: "from-[#00D084]/20 to-emerald-500/5" },
  HIIT: { icon: Flame, gradient: "from-orange-500/20 to-[#00D084]/5" },
  Core: { icon: Activity, gradient: "from-[#00D084]/20 to-cyan-500/5" },
  "Full Body": { icon: Zap, gradient: "from-yellow-500/15 to-[#00D084]/5" },
  Mobility: { icon: Wind, gradient: "from-blue-500/15 to-[#00D084]/5" },
  Recovery: { icon: Heart, gradient: "from-pink-500/15 to-[#00D084]/5" },
  Beginner: { icon: Sparkles, gradient: "from-[#00D084]/20 to-purple-500/5" },
};

const DIFF_COLOR: Record<string, string> = {
  Beginner: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
  Intermediate: "bg-yellow-500/10 text-yellow-400 border-yellow-500/20",
  Advanced: "bg-red-500/10 text-red-400 border-red-500/20",
};

// ── Helpers ───────────────────────────────────────────────────────────────────

function Skeleton({ className }: { className?: string }) {
  return <div className={`animate-pulse rounded-md bg-[#2A2A2A] ${className ?? ""}`} />;
}

// ── Hero ─────────────────────────────────────────────────────────────────────

function Hero() {
  return (
    <motion.section
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
      className="relative overflow-hidden rounded-3xl border border-[#2A2A2A] bg-gradient-to-br from-[#1A1A1A] via-[#1E1E1E] to-[#0D0D0D] p-6 md:p-10"
    >
      <div className="absolute -top-24 -right-24 h-64 w-64 rounded-full bg-[#00D084]/20 blur-3xl" />
      <div className="absolute -bottom-24 -left-24 h-64 w-64 rounded-full bg-emerald-500/10 blur-3xl" />
      <div className="relative max-w-2xl">
        <Badge className="bg-[#00D084]/10 text-[#00D084] border border-[#00D084]/30 hover:bg-[#00D084]/15">
          <Sparkles className="h-3 w-3 mr-1" /> AI Recommended For You
        </Badge>
        <h1 className="mt-4 text-3xl md:text-5xl font-bold tracking-tight text-[#F5F5F5]">
          Train Smarter with <span className="text-[#00D084]">AI-Powered</span> Workouts
        </h1>
        <p className="mt-3 text-[#B0B0B0] md:text-lg max-w-xl">
          Personalized training programs optimized for your goals, recovery, and performance.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Button
            asChild
            className="h-12 px-6 bg-[#00D084] text-[#0D0D0D] hover:bg-[#00D084]/90 font-semibold shadow-[0_0_32px_-8px_#00D084]"
          >
            <Link
              to="/ai-workout"
              search={{ exercise: undefined, queue: undefined, routineName: undefined }}
            >
              <Play className="h-4 w-4" /> Start AI Workout
            </Link>
          </Button>
        </div>
      </div>
    </motion.section>
  );
}

// ── Categories ────────────────────────────────────────────────────────────────

function Categories({
  exercises,
  onFilter,
  activeFilter,
}: {
  exercises: AIExercise[];
  onFilter: (cat: string | null) => void;
  activeFilter: string | null;
}) {
  // Count exercises per category (primary + tags)
  const counts = useMemo(() => {
    const c: Record<string, number> = {};
    for (const ex of exercises) {
      c[ex.category] = (c[ex.category] ?? 0) + 1;
      for (const tag of ex.tags) {
        c[tag] = (c[tag] ?? 0) + 1;
      }
    }
    return c;
  }, [exercises]);

  const categories = Object.entries(CATEGORY_META).map(([name, meta]) => ({
    name,
    icon: meta.icon,
    gradient: meta.gradient,
    count: counts[name] ?? 0,
  }));

  return (
    <section aria-label="Workout categories">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold text-[#F5F5F5]">Categories</h2>
        {activeFilter && (
          <button
            onClick={() => onFilter(null)}
            className="text-sm text-[#00D084] hover:underline flex items-center gap-1"
          >
            Clear filter <ChevronRight className="h-4 w-4" />
          </button>
        )}
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-7 gap-3">
        {categories.map((c, i) => {
          const Icon = c.icon;
          const active = activeFilter === c.name;
          return (
            <motion.button
              key={c.name}
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.35, delay: i * 0.04 }}
              whileHover={{ y: -4 }}
              onClick={() => onFilter(active ? null : c.name)}
              className={`group relative overflow-hidden rounded-2xl border bg-gradient-to-br ${c.gradient} bg-[#1A1A1A] p-4 text-left transition-all hover:border-[#00D084]/40 hover:shadow-[0_0_28px_-12px_#00D084] ${
                active ? "border-[#00D084]/60" : "border-[#2A2A2A]"
              }`}
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#00D084]/10 ring-1 ring-[#00D084]/30">
                <Icon className="h-5 w-5 text-[#00D084]" />
              </div>
              <p className="mt-3 text-sm font-semibold text-[#F5F5F5]">{c.name}</p>
              <p className="text-xs text-[#B0B0B0]">{c.count} workouts</p>
            </motion.button>
          );
        })}
      </div>
    </section>
  );
}

// ── Workout card ──────────────────────────────────────────────────────────────

function WorkoutCard({ ex, i, isAIPick }: { ex: AIExercise; i: number; isAIPick: boolean }) {
  const catMeta = CATEGORY_META[ex.category];
  const CatIcon = catMeta?.icon ?? Dumbbell;

  return (
    <motion.article
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.4, delay: (i % 6) * 0.05 }}
      whileHover={{ y: -4 }}
      className="group relative overflow-hidden rounded-2xl border border-[#2A2A2A] bg-[#1A1A1A] transition-all hover:border-[#00D084]/40 hover:shadow-[0_12px_40px_-12px_rgba(0,208,132,0.35)]"
    >
      {/* Clickable area → exercise detail page */}
      <a href={`/workout/${ex.id}`} className="block">
        <div
          className={`relative h-40 bg-gradient-to-br ${catMeta?.gradient ?? "from-[#1E1E1E] to-[#0D0D0D]"} overflow-hidden`}
        >
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_30%,rgba(0,208,132,0.18),transparent_60%)]" />
          <div className="absolute inset-0 flex items-center justify-center">
            <CatIcon className="h-14 w-14 text-[#00D084]/30 group-hover:text-[#00D084]/60 transition" />
          </div>
          {isAIPick && (
            <Badge className="absolute top-3 left-3 bg-[#0D0D0D]/80 backdrop-blur border border-[#00D084]/40 text-[#00D084]">
              <Sparkles className="h-3 w-3 mr-1" /> AI Pick
            </Badge>
          )}
          <Badge className={`absolute top-3 right-3 border ${DIFF_COLOR[ex.difficulty]}`}>
            {ex.difficulty}
          </Badge>
        </div>

        <div className="p-4 pb-2 space-y-2">
          <div>
            <p className="text-xs text-[#00D084] font-medium">{ex.category}</p>
            <h3 className="mt-0.5 text-base font-semibold text-[#F5F5F5] group-hover:text-[#00D084] transition">
              {ex.title}
            </h3>
            <p className="text-[10px] text-[#B0B0B0] mt-0.5">{ex.ai_focus}</p>
          </div>
          <div className="flex items-center gap-4 text-xs text-[#B0B0B0]">
            <span className="flex items-center gap-1">
              <Clock className="h-3.5 w-3.5" /> {ex.duration_minutes} min
            </span>
            <span className="flex items-center gap-1">
              <Flame className="h-3.5 w-3.5" /> {ex.calories_estimate} cal
            </span>
          </div>
        </div>
      </a>

      {/* Start workout button — navigates directly to ai-workout */}
      <div className="px-4 pb-4">
        <Button
          asChild
          className="w-full h-10 bg-[#00D084]/10 text-[#00D084] border border-[#00D084]/30 hover:bg-[#00D084] hover:text-[#0D0D0D] transition"
        >
          <a href={`/ai-workout?exercise=${ex.id}`}>
            <Play className="h-4 w-4" /> Start Workout
          </a>
        </Button>
      </div>
    </motion.article>
  );
}

// ── Featured workouts ─────────────────────────────────────────────────────────

function FeaturedWorkouts({
  exercises,
  filter,
  searchInput,
  onSearchChange,
  aiPickCategory,
}: {
  exercises: AIExercise[];
  filter: string | null;
  searchInput: string;
  onSearchChange: (v: string) => void;
  aiPickCategory: WorkoutCategory | null;
}) {
  return (
    <section aria-label="Featured workouts">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-4">
        <div>
          <h2 className="text-lg font-semibold text-[#F5F5F5]">
            {filter ? `${filter} Workouts` : "AI Exercises"}
          </h2>
          <p className="text-sm text-[#B0B0B0]">
            {exercises.length} MediaPipe-ready exercise{exercises.length !== 1 ? "s" : ""} with
            real-time form analysis
          </p>
        </div>

        {/* Search box */}
        <div className="relative w-full sm:w-64 shrink-0">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#B0B0B0] pointer-events-none" />
          <input
            type="text"
            placeholder="Search exercises…"
            value={searchInput}
            onChange={(e) => onSearchChange(e.target.value)}
            className="w-full h-10 rounded-xl bg-[#1A1A1A] border border-[#2A2A2A] pl-9 pr-8 text-sm text-[#F5F5F5] placeholder-[#555] focus:outline-none focus:border-[#00D084]/50 transition"
          />
          {searchInput && (
            <button
              onClick={() => onSearchChange("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[#B0B0B0] hover:text-[#F5F5F5] transition"
              aria-label="Clear search"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      {exercises.length === 0 ? (
        <div className="py-12 text-center rounded-2xl border border-[#2A2A2A] bg-[#1A1A1A]">
          <Search className="h-10 w-10 text-[#2A2A2A] mx-auto mb-3" />
          <p className="text-[#B0B0B0] text-sm">No exercises match your search.</p>
          <p className="text-[#555] text-xs mt-1">Try a different keyword or clear the filter.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {exercises.map((ex, i) => (
            <WorkoutCard
              key={ex.id}
              ex={ex}
              i={i}
              isAIPick={aiPickCategory ? ex.category === aiPickCategory : ex.is_ai_pick}
            />
          ))}
        </div>
      )}
    </section>
  );
}

// ── AI Panel ──────────────────────────────────────────────────────────────────

const AI_INSIGHTS = [
  {
    icon: Eye,
    title: "Form Analysis",
    text: "Real-time AI monitors your joint angles and gives instant corrective feedback.",
    color: "text-[#00D084]",
  },
  {
    icon: CheckCircle2,
    title: "Rep Counting",
    text: "Automatic rep detection for 9 exercises: squats, push-ups, lunges, mountain climbers, and more.",
    color: "text-emerald-400",
  },
  {
    icon: Heart,
    title: "Recovery Awareness",
    text: "AI form score tracks fatigue — lower scores signal time to rest.",
    color: "text-pink-400",
  },
  {
    icon: Brain,
    title: "Personalized Cues",
    text: "Live corrective feedback so every rep counts toward your goals.",
    color: "text-cyan-400",
  },
];

function AIPanel() {
  return (
    <section
      aria-label="AI insights"
      className="relative overflow-hidden rounded-3xl border border-[#00D084]/20 bg-gradient-to-br from-[#1A1A1A] to-[#0D0D0D] p-6 h-full"
    >
      <div className="absolute -top-20 -right-20 h-48 w-48 rounded-full bg-[#00D084]/15 blur-3xl" />
      <div className="relative">
        <div className="flex items-center gap-2 mb-5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#00D084]/10 ring-1 ring-[#00D084]/30">
            <Brain className="h-5 w-5 text-[#00D084]" />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-[#F5F5F5]">AI Capabilities</h2>
            <p className="text-xs text-[#B0B0B0]">What FORMAI does during your workout</p>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {AI_INSIGHTS.map((s, i) => {
            const Icon = s.icon;
            return (
              <motion.div
                key={s.title}
                initial={{ opacity: 0, x: -10 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: i * 0.06 }}
                className="rounded-2xl border border-[#2A2A2A] bg-[#1E1E1E]/60 backdrop-blur p-4 hover:border-[#00D084]/40 transition"
              >
                <div className="flex items-start gap-3">
                  <Icon className={`h-5 w-5 mt-0.5 ${s.color}`} />
                  <div>
                    <p className="text-sm font-semibold text-[#F5F5F5]">{s.title}</p>
                    <p className="text-xs text-[#B0B0B0] mt-0.5">{s.text}</p>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

// ── Progress rings ────────────────────────────────────────────────────────────

function Ring({ value, label, sub }: { value: number; label: string; sub: string }) {
  const r = 38;
  const c = 2 * Math.PI * r;
  const offset = c - (Math.min(value, 100) / 100) * c;
  return (
    <div className="flex flex-col items-center">
      <div className="relative h-24 w-24">
        <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90">
          <circle cx="50" cy="50" r={r} stroke="#2A2A2A" strokeWidth="8" fill="none" />
          <motion.circle
            cx="50"
            cy="50"
            r={r}
            stroke="#00D084"
            strokeWidth="8"
            fill="none"
            strokeLinecap="round"
            strokeDasharray={c}
            initial={{ strokeDashoffset: c }}
            whileInView={{ strokeDashoffset: offset }}
            viewport={{ once: true }}
            transition={{ duration: 1.2, ease: "easeOut" }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-lg font-bold text-[#F5F5F5]">{Math.min(value, 100)}%</span>
        </div>
      </div>
      <p className="mt-2 text-sm font-medium text-[#F5F5F5]">{label}</p>
      <p className="text-xs text-[#B0B0B0]">{sub}</p>
    </div>
  );
}

// ── Progress section ──────────────────────────────────────────────────────────

function ProgressSection({
  stats,
  isLoading,
}: {
  stats?: {
    weeklyWorkouts: number;
    weeklyCalories: number;
    weeklyMinutes: number;
    currentStreak: number;
    avgFormScore: number | null;
  };
  isLoading: boolean;
}) {
  const workoutPct = stats ? Math.round((stats.weeklyWorkouts / 5) * 100) : 0;
  const caloriePct = stats ? Math.round((stats.weeklyCalories / 2000) * 100) : 0;
  const minutesPct = stats ? Math.round((stats.weeklyMinutes / 150) * 100) : 0;
  const scorePct = stats?.avgFormScore ?? 0;

  const statCards = [
    {
      icon: Award,
      label: "Weekly Streak",
      value: stats ? `${stats.currentStreak} days` : "—",
      v: Math.min(Math.round(((stats?.currentStreak ?? 0) / 7) * 100), 100),
    },
    {
      icon: Flame,
      label: "Calories",
      value: stats ? stats.weeklyCalories.toLocaleString() : "—",
      v: Math.min(caloriePct, 100),
    },
    {
      icon: Clock,
      label: "Active Minutes",
      value: stats ? `${Math.round(stats.weeklyMinutes)} min` : "—",
      v: Math.min(minutesPct, 100),
    },
    {
      icon: Target,
      label: "Goal Progress",
      value: stats
        ? `${Math.min(Math.round((workoutPct + caloriePct + minutesPct) / 3), 100)}%`
        : "—",
      v: Math.min(Math.round((workoutPct + caloriePct + minutesPct) / 3), 100),
    },
  ];

  return (
    <section
      aria-label="Weekly progress"
      className="rounded-3xl border border-[#2A2A2A] bg-[#1A1A1A] p-6"
    >
      <div className="flex items-center justify-between mb-5">
        <h2 className="text-lg font-semibold text-[#F5F5F5]">This Week</h2>
        {!isLoading && stats && (
          <Badge className="bg-[#00D084]/10 text-[#00D084] border border-[#00D084]/30">
            <TrendingUp className="h-3 w-3 mr-1" />
            {stats.weeklyWorkouts >= 3 ? "On track" : "Keep going"}
          </Badge>
        )}
      </div>
      {isLoading ? (
        <Skeleton className="h-40 w-full" />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="grid grid-cols-2 gap-3">
            {statCards.map((s) => {
              const Icon = s.icon;
              return (
                <div key={s.label} className="rounded-2xl border border-[#2A2A2A] bg-[#1E1E1E] p-4">
                  <div className="flex items-center gap-2 text-[#B0B0B0]">
                    <Icon className="h-4 w-4 text-[#00D084]" />
                    <span className="text-xs">{s.label}</span>
                  </div>
                  <p className="mt-2 text-xl font-bold text-[#F5F5F5]">{s.value}</p>
                  <Progress value={s.v} className="mt-2 h-1.5 bg-[#2A2A2A] [&>div]:bg-[#00D084]" />
                </div>
              );
            })}
          </div>
          <div className="flex items-center justify-around rounded-2xl border border-[#2A2A2A] bg-[#1E1E1E] p-4">
            <Ring value={Math.min(workoutPct, 100)} label="Workouts" sub="Weekly" />
            <Ring
              value={Math.min(Math.round(((stats?.currentStreak ?? 0) / 7) * 100), 100)}
              label="Streak"
              sub={`${stats?.currentStreak ?? 0} / 7`}
            />
            <Ring
              value={scorePct}
              label="AI Score"
              sub={scorePct > 0 ? (scorePct >= 85 ? "Elite" : "Good") : "N/A"}
            />
          </div>
        </div>
      )}
    </section>
  );
}

// ── Workout session timer ─────────────────────────────────────────────────────

function fmtDuration(s: number): string {
  const m = Math.floor(s / 60);
  const sec = s % 60;
  if (m === 0) return `${sec}s`;
  if (sec === 0) return `${m}m`;
  return `${m}m ${sec}s`;
}

function TimerWidget() {
  const {
    status,
    elapsedSeconds,
    currentExercise,
    exerciseLabel,
    caloriesBurned,
    reps,
    lastSession,
    isRoutineMode,
    routineName,
    currentExerciseIndex,
    totalExerciseCount,
    exerciseQueue,
    totalCalories,
    completedExercises,
  } = useSyncExternalStore(
    subscribeWorkoutSession,
    getWorkoutSessionSnapshot,
    getWorkoutSessionSnapshot,
  );

  const mm = String(Math.floor(elapsedSeconds / 60)).padStart(2, "0");
  const ss = String(elapsedSeconds % 60).padStart(2, "0");

  // Ring fills over a 30-minute reference session, capped at 100%
  const TARGET_SECONDS = 30 * 60;
  const pct = elapsedSeconds > 0 ? Math.min((elapsedSeconds / TARGET_SECONDS) * 100, 100) : 0;
  const r = 70;
  const circ = 2 * Math.PI * r;
  const offset = circ - (pct / 100) * circ;

  const isActive = status === "active";
  const isPaused = status === "paused";
  const isCompleted = status === "completed";
  const isIdle = status === "idle";

  const badge = {
    idle: { text: "Idle", cls: "bg-[#1E1E1E] text-[#B0B0B0] border-[#3A3A3A]" },
    active: { text: "● Workout Active", cls: "bg-[#00D084]/10 text-[#00D084] border-[#00D084]/30" },
    paused: { text: "⏸ Paused", cls: "bg-yellow-500/10 text-yellow-400 border-yellow-500/20" },
    completed: {
      text: "✓ Session Complete",
      cls: "bg-[#00D084]/10 text-[#00D084] border-[#00D084]/30",
    },
  }[status];

  const ringColor = isPaused ? "#F59E0B" : "#00D084";
  const ringGlow = isActive
    ? `drop-shadow(0 0 10px #00D084)`
    : isPaused
      ? `drop-shadow(0 0 6px #F59E0B)`
      : `drop-shadow(0 0 4px #00D084)`;
  const ringOpacity = isIdle ? 0.2 : 1;

  // Routine progress: completed exercises / total
  const routineProgressPct =
    isRoutineMode && totalExerciseCount > 0
      ? Math.round((completedExercises.length / totalExerciseCount) * 100)
      : 0;
  const nextExercise = exerciseQueue[0] ?? null;

  // Display calories: session total (all exercises) while in routine mode
  const displayCalories = isRoutineMode ? totalCalories + caloriesBurned : caloriesBurned;

  // Subtitle line below "Session Timer"
  const subtitle =
    isActive && exerciseLabel
      ? isRoutineMode
        ? `${exerciseLabel} · Ex. ${currentExerciseIndex + 1}/${totalExerciseCount}`
        : exerciseLabel
      : isPaused && exerciseLabel
        ? isRoutineMode
          ? `${exerciseLabel} — paused · Ex. ${currentExerciseIndex + 1}/${totalExerciseCount}`
          : `${exerciseLabel} — paused`
        : isCompleted
          ? "Session saved to history"
          : "Start a workout to begin tracking";

  return (
    <section
      aria-label="Session timer"
      className="relative overflow-hidden rounded-3xl border border-[#2A2A2A] bg-gradient-to-br from-[#1A1A1A] to-[#0D0D0D] p-6 h-full"
    >
      <div
        className={`absolute -bottom-20 -right-20 h-48 w-48 rounded-full blur-3xl transition-all duration-1000 ${
          isActive ? "bg-[#00D084]/25" : "bg-[#00D084]/10"
        }`}
      />

      <div className="relative">
        {/* Header */}
        <div className="flex items-center justify-between mb-5">
          <div>
            <h2 className="text-lg font-semibold text-[#F5F5F5]">
              {isRoutineMode && routineName ? routineName : "Session Timer"}
            </h2>
            <p className="text-xs text-[#B0B0B0]">{subtitle}</p>
          </div>
          <Badge className={`border ${badge.cls}`}>{badge.text}</Badge>
        </div>

        <div className="flex flex-col items-center">
          {/* Ring */}
          <div className="relative h-44 w-44">
            <svg viewBox="0 0 160 160" className="h-full w-full -rotate-90">
              <circle cx="80" cy="80" r={r} stroke="#2A2A2A" strokeWidth="10" fill="none" />
              <circle
                cx="80"
                cy="80"
                r={r}
                stroke={ringColor}
                strokeWidth="10"
                fill="none"
                strokeLinecap="round"
                strokeDasharray={circ}
                strokeDashoffset={offset}
                style={{
                  transition: isActive
                    ? "stroke-dashoffset 1s linear"
                    : "stroke-dashoffset 0.5s ease",
                  filter: ringGlow,
                  opacity: ringOpacity,
                }}
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              {isActive || isPaused || isCompleted ? (
                <>
                  <span className="text-3xl font-bold text-[#F5F5F5] tabular-nums">
                    {mm}:{ss}
                  </span>
                  <span className="text-xs text-[#B0B0B0] mt-1">
                    {isActive ? "elapsed" : isCompleted ? "duration" : "paused"}
                  </span>
                </>
              ) : (
                <>
                  <Clock className="h-8 w-8 text-[#2A2A2A]" />
                  <span className="text-xs text-[#B0B0B0] mt-2 text-center px-2">
                    {lastSession ? fmtDuration(lastSession.durationSeconds) : "Ready"}
                  </span>
                </>
              )}
            </div>
          </div>

          {/* Routine progress bar */}
          {isRoutineMode && (isActive || isPaused) && (
            <div className="mt-3 w-full">
              <div className="flex justify-between text-[10px] text-[#B0B0B0] mb-1">
                <span>
                  {completedExercises.length} of {totalExerciseCount} exercises done
                </span>
                <span>{routineProgressPct}%</span>
              </div>
              <div className="h-1 bg-[#2A2A2A] rounded-full overflow-hidden">
                <div
                  className="h-full bg-[#00D084] rounded-full transition-all duration-500"
                  style={{ width: `${routineProgressPct}%` }}
                />
              </div>
              {nextExercise && (
                <p className="text-[10px] text-[#B0B0B0] mt-1">
                  Next: <span className="text-[#00D084]">{nextExercise.label}</span>
                </p>
              )}
            </div>
          )}

          {/* Live metrics — visible while active or paused */}
          {(isActive || isPaused) && (
            <div className="mt-4 grid grid-cols-2 gap-3 w-full">
              <div className="rounded-xl bg-[#1E1E1E] border border-[#2A2A2A] p-3 text-center">
                <p className="text-[10px] text-[#B0B0B0] mb-0.5">
                  {isRoutineMode ? "Total Cal" : "Calories"}
                </p>
                <p className="text-lg font-bold text-[#F5F5F5]">{displayCalories}</p>
              </div>
              <div className="rounded-xl bg-[#1E1E1E] border border-[#2A2A2A] p-3 text-center">
                <p className="text-[10px] text-[#B0B0B0] mb-0.5">
                  {currentExercise === "plank" ? "Hold (s)" : "Reps"}
                </p>
                <p className="text-lg font-bold text-[#00D084]">{reps}</p>
              </div>
            </div>
          )}

          {/* Completed — last session summary */}
          {isCompleted && lastSession && (
            <div className="mt-4 w-full rounded-xl border border-[#00D084]/20 bg-[#00D084]/5 p-3 space-y-1.5">
              <p className="text-xs text-[#00D084] font-medium text-center mb-2">
                {lastSession.routineName ?? "Last Session"}
              </p>
              {lastSession.exerciseCount > 1 && (
                <div className="flex justify-between text-xs">
                  <span className="text-[#B0B0B0]">Exercises</span>
                  <span className="text-[#F5F5F5]">{lastSession.exerciseCount}</span>
                </div>
              )}
              {lastSession.exerciseCount === 1 && (
                <div className="flex justify-between text-xs">
                  <span className="text-[#B0B0B0]">Exercise</span>
                  <span className="text-[#F5F5F5]">{lastSession.exercise}</span>
                </div>
              )}
              <div className="flex justify-between text-xs">
                <span className="text-[#B0B0B0]">Duration</span>
                <span className="text-[#F5F5F5]">{fmtDuration(lastSession.durationSeconds)}</span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-[#B0B0B0]">Calories</span>
                <span className="text-[#F5F5F5]">{lastSession.totalCalories} kcal</span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-[#B0B0B0]">Form Score</span>
                <span className="text-[#00D084] font-semibold">{lastSession.formScore}%</span>
              </div>
            </div>
          )}

          {/* Idle + prior session exists — compact summary */}
          {isIdle && lastSession && (
            <div className="mt-4 w-full rounded-xl border border-[#2A2A2A] bg-[#1E1E1E] p-3">
              <p className="text-[10px] text-[#B0B0B0] mb-1.5">Last session</p>
              <div className="flex justify-between items-center text-xs">
                <span className="text-[#F5F5F5] font-medium">
                  {lastSession.routineName ?? lastSession.exercise}
                </span>
                <span className="text-[#B0B0B0]">
                  {lastSession.totalCalories} kcal · {fmtDuration(lastSession.durationSeconds)}
                </span>
              </div>
            </div>
          )}

          {/* CTA button */}
          <div className="mt-5 w-full">
            <Button
              asChild
              className="w-full h-10 bg-[#00D084]/10 text-[#00D084] border border-[#00D084]/30 hover:bg-[#00D084] hover:text-[#0D0D0D] transition"
            >
              <a href="/ai-workout">
                <Play className="h-4 w-4" />
                {isActive || isPaused
                  ? "Go to Workout"
                  : isCompleted
                    ? "New Workout"
                    : "Start AI Workout"}
              </a>
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}

// ── Quick actions ─────────────────────────────────────────────────────────────

function QuickActions() {
  const items: Array<{
    label: string;
    icon: typeof Play;
    primary: boolean;
    to: "/ai-workout" | "/dashboard" | "/workouts";
    search?: { exercise: undefined };
  }> = [
    {
      label: "Start AI Workout",
      icon: Play,
      primary: true,
      to: "/ai-workout",
      search: { exercise: undefined },
    },
    {
      label: "AI Coach",
      icon: Sparkles,
      primary: true,
      to: "/ai-workout",
      search: { exercise: undefined },
    },
    { label: "Dashboard", icon: TrendingUp, primary: false, to: "/dashboard" },
    { label: "View Progress", icon: Award, primary: false, to: "/dashboard" },
  ];
  return (
    <section aria-label="Quick actions">
      <h2 className="text-lg font-semibold text-[#F5F5F5] mb-4">Quick Actions</h2>
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
        {items.map((a) => {
          const Icon = a.icon;
          return (
            <Button
              key={a.label}
              asChild
              className={
                a.primary
                  ? "h-12 bg-[#00D084] text-[#0D0D0D] hover:bg-[#00D084]/90 font-semibold shadow-[0_0_24px_-8px_#00D084]"
                  : "h-12 bg-transparent border border-[#2A2A2A] text-[#F5F5F5] hover:bg-[#00D084]/10 hover:border-[#00D084]/40 hover:text-[#00D084]"
              }
            >
              <Link to={a.to} search={a.search as never}>
                <Icon className="h-4 w-4" /> {a.label}
              </Link>
            </Button>
          );
        })}
      </div>
    </section>
  );
}

// ── Recent workouts table ─────────────────────────────────────────────────────

function RecentTable({ sessions, isLoading }: { sessions?: WorkoutSession[]; isLoading: boolean }) {
  return (
    <section
      aria-label="Recent workouts"
      className="rounded-3xl border border-[#2A2A2A] bg-[#1A1A1A] p-6"
    >
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold text-[#F5F5F5]">Recent Workouts</h2>
        <Link
          to="/dashboard"
          className="text-sm text-[#00D084] hover:underline flex items-center gap-1"
        >
          Dashboard <ChevronRight className="h-4 w-4" />
        </Link>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-10 w-full" />
          ))}
        </div>
      ) : !sessions || sessions.length === 0 ? (
        <div className="py-8 text-center">
          <Dumbbell className="h-10 w-10 text-[#2A2A2A] mx-auto mb-3" />
          <p className="text-[#B0B0B0] text-sm">No completed workouts yet.</p>
          <p className="text-[#B0B0B0] text-xs mt-1">
            Finish your first AI session to see results here.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs text-[#B0B0B0] border-b border-[#2A2A2A]">
                <th className="py-3 px-2 font-medium">Workout</th>
                <th className="py-3 px-2 font-medium">Duration</th>
                <th className="py-3 px-2 font-medium">Calories</th>
                <th className="py-3 px-2 font-medium hidden md:table-cell">Completion</th>
                <th className="py-3 px-2 font-medium">AI Score</th>
                <th className="py-3 px-2 font-medium hidden sm:table-cell">Date</th>
              </tr>
            </thead>
            <tbody>
              {sessions.map((r) => (
                <tr key={r.id} className="border-b border-[#2A2A2A]/50 hover:bg-white/5 transition">
                  <td className="py-3 px-2 font-medium text-[#F5F5F5]">{r.workout_title}</td>
                  <td className="py-3 px-2 text-[#B0B0B0]">
                    {r.duration_minutes != null ? formatMinutes(r.duration_minutes) : "—"}
                  </td>
                  <td className="py-3 px-2 text-[#B0B0B0]">{r.calories_burned ?? "—"}</td>
                  <td className="py-3 px-2 hidden md:table-cell">
                    <div className="flex items-center gap-2">
                      <Progress
                        value={r.completion_pct}
                        className="h-1.5 w-20 bg-[#2A2A2A] [&>div]:bg-[#00D084]"
                      />
                      <span className="text-xs text-[#B0B0B0]">{r.completion_pct}%</span>
                    </div>
                  </td>
                  <td className="py-3 px-2">
                    {r.ai_form_score !== null ? (
                      <span className="inline-flex items-center gap-1 text-[#00D084] font-semibold">
                        <Sparkles className="h-3 w-3" /> {r.ai_form_score}
                      </span>
                    ) : (
                      <span className="text-[#B0B0B0]">—</span>
                    )}
                  </td>
                  <td className="py-3 px-2 text-[#B0B0B0] hidden sm:table-cell">
                    {formatWorkoutDate(r.completed_at, true)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

// ── Page ──────────────────────────────────────────────────────────────────────

function WorkoutsPage() {
  return (
    <ProtectedRoute>
      <WorkoutsContent />
    </ProtectedRoute>
  );
}

function WorkoutsContent() {
  const { session } = useAuth();
  const token = session?.access_token ?? "";

  const [categoryFilter, setCategoryFilter] = useState<string | null>(null);
  const [searchInput, setSearchInput] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");

  // Debounce search — 300 ms delay prevents re-renders on every keystroke
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(searchInput), 300);
    return () => clearTimeout(timer);
  }, [searchInput]);

  // Fitness profile — served from TQ cache (zero extra request if already loaded elsewhere)
  const { data: fitnessProfile } = useQuery({
    queryKey: ["fitness-profile"],
    queryFn: () => getFitnessProfile({ data: { accessToken: token } }),
    enabled: !!token,
    staleTime: Infinity,
  });

  const { data: recentSessions, isLoading: sessionsLoading } = useQuery({
    queryKey: ["recent-sessions"],
    queryFn: () => getRecentSessions({ data: { accessToken: token, limit: 20 } }),
    enabled: !!token,
    staleTime: 60_000,
  });

  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ["dashboard-stats"],
    queryFn: () => getDashboardStats({ data: { accessToken: token } }),
    enabled: !!token,
    staleTime: 60_000,
  });

  // Step 1: sort AI_EXERCISES by personalization goal + level
  const prioritizedExercises = useMemo(() => {
    if (!fitnessProfile) return AI_EXERCISES;

    const goalCats = GOAL_PRIORITY[fitnessProfile.fitness_goal as FitnessGoal];
    const levelOrder = LEVEL_DIFFICULTY[fitnessProfile.fitness_level as FitnessLevel];

    return [...AI_EXERCISES].sort((a, b) => {
      const aGoal = goalCats.indexOf(a.category);
      const bGoal = goalCats.indexOf(b.category);
      const aG = aGoal === -1 ? 999 : aGoal;
      const bG = bGoal === -1 ? 999 : bGoal;
      if (aG !== bG) return aG - bG;

      const aLevel = levelOrder.indexOf(a.difficulty);
      const bLevel = levelOrder.indexOf(b.difficulty);
      return (aLevel === -1 ? 999 : aLevel) - (bLevel === -1 ? 999 : bLevel);
    });
  }, [fitnessProfile]);

  // Step 2: apply category filter + debounced search
  const displayedExercises = useMemo(() => {
    let list = prioritizedExercises;

    if (categoryFilter) {
      list = list.filter(
        (ex) =>
          ex.category === categoryFilter || ex.tags.includes(categoryFilter as WorkoutCategory),
      );
    }

    if (debouncedSearch.trim()) {
      const q = debouncedSearch.toLowerCase();
      list = list.filter(
        (ex) =>
          ex.title.toLowerCase().includes(q) ||
          ex.category.toLowerCase().includes(q) ||
          ex.difficulty.toLowerCase().includes(q) ||
          ex.ai_focus.toLowerCase().includes(q) ||
          ex.description.toLowerCase().includes(q) ||
          ex.tags.some((t) => t.toLowerCase().includes(q)),
      );
    }

    return list;
  }, [prioritizedExercises, categoryFilter, debouncedSearch]);

  // AI pick category: top goal priority when profile exists; null for static fallback
  const aiPickCategory = fitnessProfile
    ? GOAL_PRIORITY[fitnessProfile.fitness_goal as FitnessGoal][0]
    : null;

  return (
    <div className="min-h-screen bg-[#0D0D0D] text-[#F5F5F5] antialiased">
      <Sidebar activeLabel="Workouts" />
      <div className="md:pl-[280px]">
        <TopNavbar />
        <main className="px-4 md:px-8 py-6 md:py-8 space-y-8 max-w-[1600px] mx-auto">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold tracking-tight">Workouts</h1>
            <p className="mt-1 text-sm text-[#B0B0B0]">
              AI-personalized programs ready for real-time form analysis
            </p>
          </div>

          <Hero />

          <Categories
            exercises={AI_EXERCISES}
            onFilter={setCategoryFilter}
            activeFilter={categoryFilter}
          />

          <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 items-stretch">
            <div className="xl:col-span-2">
              <AIPanel />
            </div>
            <TimerWidget />
          </div>

          <FeaturedWorkouts
            exercises={displayedExercises}
            filter={categoryFilter}
            searchInput={searchInput}
            onSearchChange={setSearchInput}
            aiPickCategory={aiPickCategory}
          />

          <ProgressSection stats={stats} isLoading={statsLoading} />

          <QuickActions />

          <RecentTable sessions={recentSessions?.slice(0, 8)} isLoading={sessionsLoading} />
        </main>
      </div>
    </div>
  );
}
