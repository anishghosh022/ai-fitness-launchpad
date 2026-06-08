import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, type ElementType } from "react";
import { useQuery } from "@tanstack/react-query";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { useAuth } from "@/lib/auth/AuthProvider";
import { getFitnessProfile } from "@/lib/api/fitness-profile.functions";
import { getExerciseById, getPersonalizedRecommendation } from "@/lib/exercises/exerciseData";
import type { ExerciseDetailMetadata } from "@/lib/exercises/exerciseData";
import type { FitnessGoal, FitnessLevel } from "@/lib/supabase/types";
import { motion } from "framer-motion";
import {
  Dumbbell,
  Flame,
  Clock,
  Zap,
  Sparkles,
  Play,
  ChevronLeft,
  Brain,
  Target,
  Activity,
  CheckCircle2,
  AlertTriangle,
  User,
  BarChart2,
  Wind,
  Heart,
  Timer,
  ListChecks,
} from "lucide-react";
import Sidebar from "@/components/dashboard/Sidebar";
import TopNavbar from "@/components/dashboard/TopNavbar";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export const Route = createFileRoute("/workout/$exerciseId")({
  head: () => ({
    meta: [
      { title: "Exercise Guide — FORMAI" },
      {
        name: "description",
        content:
          "AI-powered exercise guide with real-time form analysis, personalized coaching, and workout tracking.",
      },
    ],
  }),
  component: ExerciseDetailPage,
});

// ── Visual metadata maps ──────────────────────────────────────────────────────

const CATEGORY_GRADIENT: Record<string, string> = {
  Strength: "from-[#00D084]/20 to-emerald-500/5",
  HIIT: "from-orange-500/20 to-[#00D084]/5",
  Core: "from-[#00D084]/20 to-cyan-500/5",
  "Full Body": "from-yellow-500/15 to-[#00D084]/5",
  Mobility: "from-blue-500/15 to-[#00D084]/5",
  Recovery: "from-pink-500/15 to-[#00D084]/5",
  Beginner: "from-[#00D084]/20 to-purple-500/5",
};

const CATEGORY_ICON: Record<string, ElementType> = {
  Strength: Dumbbell,
  HIIT: Flame,
  Core: Activity,
  "Full Body": Zap,
  Mobility: Wind,
  Recovery: Heart,
  Beginner: Sparkles,
};

const DIFF_BADGE: Record<string, string> = {
  Beginner: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
  Intermediate: "bg-yellow-500/10 text-yellow-400 border-yellow-500/20",
  Advanced: "bg-red-500/10 text-red-400 border-red-500/20",
};

const INTENSITY_COLOR: Record<string, string> = {
  Low: "text-emerald-400",
  Medium: "text-yellow-400",
  High: "text-red-400",
};

const INTENSITY_BG: Record<string, string> = {
  Low: "bg-emerald-500/10 border-emerald-500/20",
  Medium: "bg-yellow-500/10 border-yellow-500/20",
  High: "bg-red-500/10 border-red-500/20",
};

// ── Card wrapper ──────────────────────────────────────────────────────────────

function Card({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={`rounded-2xl border border-[#2A2A2A] bg-[#1A1A1A] p-5 ${className}`}>
      {children}
    </div>
  );
}

// ── Section title ─────────────────────────────────────────────────────────────

function SectionTitle({
  icon: Icon,
  title,
  iconColor = "text-[#00D084]",
}: {
  icon: ElementType;
  title: string;
  iconColor?: string;
}) {
  return (
    <div className="flex items-center gap-2 mb-4">
      <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#00D084]/10 ring-1 ring-[#00D084]/20">
        <Icon className={`h-4 w-4 ${iconColor}`} />
      </div>
      <h2 className="text-sm font-semibold text-[#F5F5F5] uppercase tracking-wide">{title}</h2>
    </div>
  );
}

// ── Exercise header ───────────────────────────────────────────────────────────

function ExerciseHeader({ exercise }: { exercise: ExerciseDetailMetadata }) {
  const gradient = CATEGORY_GRADIENT[exercise.category] ?? "from-[#1E1E1E] to-[#0D0D0D]";
  const CatIcon = CATEGORY_ICON[exercise.category] ?? Dumbbell;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className={`relative overflow-hidden rounded-3xl border border-[#2A2A2A] bg-gradient-to-br ${gradient} bg-[#1A1A1A] p-6 md:p-10`}
    >
      <div className="absolute -top-24 -right-24 h-72 w-72 rounded-full bg-[#00D084]/10 blur-3xl" />
      <div className="absolute -bottom-24 -left-24 h-64 w-64 rounded-full bg-emerald-500/5 blur-3xl" />

      {/* Icon */}
      <div className="absolute top-6 right-6 md:top-10 md:right-10 h-20 w-20 md:h-32 md:w-32 flex items-center justify-center opacity-10">
        <CatIcon className="h-full w-full text-[#00D084]" />
      </div>

      <div className="relative">
        {/* Badge row */}
        <div className="flex flex-wrap gap-2 mb-4">
          <Badge className="bg-[#00D084]/10 text-[#00D084] border border-[#00D084]/30 hover:bg-[#00D084]/15">
            <Brain className="h-3 w-3 mr-1" /> AI-Powered
          </Badge>
          <Badge className="bg-[#1E1E1E] text-[#B0B0B0] border border-[#2A2A2A]">
            {exercise.category}
          </Badge>
          <Badge className={`border ${DIFF_BADGE[exercise.difficulty]}`}>
            {exercise.difficulty}
          </Badge>
          <Badge
            className={`border ${INTENSITY_BG[exercise.intensity]} ${INTENSITY_COLOR[exercise.intensity]}`}
          >
            {exercise.intensity} Intensity
          </Badge>
        </div>

        {/* Title */}
        <h1 className="text-3xl md:text-5xl font-bold tracking-tight text-[#F5F5F5]">
          {exercise.title}
        </h1>
        <p className="mt-3 text-[#B0B0B0] md:text-lg max-w-2xl leading-relaxed">
          {exercise.description}
        </p>

        {/* Quick stats */}
        <div className="mt-6 flex flex-wrap gap-4">
          <div className="flex items-center gap-2 rounded-xl border border-[#2A2A2A] bg-[#0D0D0D]/60 px-4 py-2.5">
            <Clock className="h-4 w-4 text-[#00D084]" />
            <div>
              <p className="text-[10px] text-[#B0B0B0] uppercase tracking-wide">Duration</p>
              <p className="text-sm font-semibold text-[#F5F5F5]">
                {exercise.recommendedDurationMinutes} min
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 rounded-xl border border-[#2A2A2A] bg-[#0D0D0D]/60 px-4 py-2.5">
            <Flame className="h-4 w-4 text-orange-400" />
            <div>
              <p className="text-[10px] text-[#B0B0B0] uppercase tracking-wide">Calories/min</p>
              <p className="text-sm font-semibold text-[#F5F5F5]">
                ~{exercise.estimatedCaloriesPerMinute} kcal
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 rounded-xl border border-[#2A2A2A] bg-[#0D0D0D]/60 px-4 py-2.5">
            <Target className="h-4 w-4 text-cyan-400" />
            <div>
              <p className="text-[10px] text-[#B0B0B0] uppercase tracking-wide">Target Muscles</p>
              <p className="text-sm font-semibold text-[#F5F5F5]">
                {exercise.targetMuscles.length} groups
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 rounded-xl border border-[#2A2A2A] bg-[#0D0D0D]/60 px-4 py-2.5">
            <Timer className="h-4 w-4 text-purple-400" />
            <div>
              <p className="text-[10px] text-[#B0B0B0] uppercase tracking-wide">Tracking</p>
              <p className="text-sm font-semibold text-[#F5F5F5]">
                {exercise.isTimeBased ? "Time-Based" : "Rep-Based"}
              </p>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

// ── Description + benefits ────────────────────────────────────────────────────

function DescriptionCard({ exercise }: { exercise: ExerciseDetailMetadata }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.4 }}
    >
      <Card>
        <SectionTitle icon={BarChart2} title="About this Exercise" />
        <div className="space-y-4">
          <div>
            <h3 className="text-xs font-semibold text-[#B0B0B0] uppercase tracking-wide mb-2">
              Key Benefits
            </h3>
            <ul className="space-y-2">
              {exercise.benefits.map((b, i) => (
                <li key={i} className="flex items-start gap-2.5 text-sm text-[#F5F5F5]">
                  <CheckCircle2 className="h-4 w-4 text-[#00D084] shrink-0 mt-0.5" />
                  {b}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Card>
    </motion.div>
  );
}

// ── Target muscles ────────────────────────────────────────────────────────────

function TargetMusclesCard({ exercise }: { exercise: ExerciseDetailMetadata }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.4, delay: 0.05 }}
    >
      <Card>
        <SectionTitle icon={Target} title="Target Muscles" iconColor="text-cyan-400" />
        <div className="flex flex-wrap gap-2">
          {exercise.targetMuscles.map((muscle) => (
            <span
              key={muscle}
              className="inline-flex items-center gap-1.5 rounded-lg border border-cyan-500/20 bg-cyan-500/5 px-3 py-1.5 text-xs font-medium text-cyan-300"
            >
              <div className="h-1.5 w-1.5 rounded-full bg-cyan-400" />
              {muscle}
            </span>
          ))}
        </div>
      </Card>
    </motion.div>
  );
}

// ── AI form guidance ──────────────────────────────────────────────────────────

function AIFormTipsCard({ exercise }: { exercise: ExerciseDetailMetadata }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.4, delay: 0.1 }}
    >
      <Card>
        <SectionTitle icon={Brain} title="AI Form Guidance" />
        <p className="text-xs text-[#B0B0B0] mb-4">
          These are the cues FORMAI's AI monitors in real-time during your session.
        </p>
        <ol className="space-y-3">
          {exercise.aiFormTips.map((tip, i) => (
            <li key={i} className="flex items-start gap-3">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#00D084]/10 text-xs font-bold text-[#00D084] ring-1 ring-[#00D084]/30">
                {i + 1}
              </span>
              <p className="text-sm text-[#F5F5F5] pt-0.5">{tip}</p>
            </li>
          ))}
        </ol>
      </Card>
    </motion.div>
  );
}

// ── Common mistakes ───────────────────────────────────────────────────────────

function CommonMistakesCard({ exercise }: { exercise: ExerciseDetailMetadata }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.4, delay: 0.15 }}
    >
      <Card>
        <SectionTitle icon={AlertTriangle} title="Common Mistakes" iconColor="text-orange-400" />
        <p className="text-xs text-[#B0B0B0] mb-4">
          FORMAI's AI actively detects these errors and gives you real-time feedback.
        </p>
        <ul className="space-y-3">
          {exercise.commonMistakes.map((mistake, i) => (
            <li key={i} className="flex items-start gap-3">
              <AlertTriangle className="h-4 w-4 text-orange-400 shrink-0 mt-0.5" />
              <p className="text-sm text-[#F5F5F5]">{mistake}</p>
            </li>
          ))}
        </ul>
      </Card>
    </motion.div>
  );
}

// ── Start workout CTA ─────────────────────────────────────────────────────────

function StartWorkoutCard({ exercise }: { exercise: ExerciseDetailMetadata }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.1 }}
    >
      <div className="relative overflow-hidden rounded-2xl border border-[#00D084]/30 bg-gradient-to-br from-[#00D084]/10 to-[#1A1A1A] p-5">
        <div className="absolute -top-12 -right-12 h-36 w-36 rounded-full bg-[#00D084]/15 blur-3xl" />
        <div className="relative">
          <div className="flex items-center gap-2 mb-3">
            <Sparkles className="h-4 w-4 text-[#00D084]" />
            <span className="text-xs font-semibold text-[#00D084] uppercase tracking-wide">
              AI Workout Ready
            </span>
          </div>
          <p className="text-sm text-[#B0B0B0] mb-4 leading-relaxed">
            Launch a live session with real-time rep counting, form scoring, and instant feedback
            from FORMAI's AI engine.
          </p>
          <Button
            asChild
            className="w-full h-12 bg-[#00D084] text-[#0D0D0D] hover:bg-[#00D084]/90 font-semibold shadow-[0_0_32px_-8px_#00D084] text-base"
          >
            <a href={`/ai-workout?exercise=${exercise.id}`}>
              <Play className="h-4 w-4" />
              Start {exercise.title}
            </a>
          </Button>
          <p className="mt-3 text-center text-[10px] text-[#555]">
            Camera access required for pose detection
          </p>
        </div>
      </div>
    </motion.div>
  );
}

// ── Personalization card ──────────────────────────────────────────────────────

function PersonalizationCard({
  exercise,
  goal,
  level,
}: {
  exercise: ExerciseDetailMetadata;
  goal: FitnessGoal | null;
  level: FitnessLevel | null;
}) {
  const { goalMessage, levelNote, headline } = useMemo(
    () => getPersonalizedRecommendation(exercise, goal, level),
    [exercise, goal, level],
  );

  const hasProfile = goal && level;

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.4, delay: 0.2 }}
    >
      <Card>
        <div className="flex items-center gap-2 mb-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-purple-500/10 ring-1 ring-purple-500/20">
            <User className="h-4 w-4 text-purple-400" />
          </div>
          <div>
            <h2 className="text-xs font-semibold text-[#F5F5F5] uppercase tracking-wide">
              Your Recommendation
            </h2>
            {hasProfile && <p className="text-[10px] text-[#00D084]">{headline}</p>}
          </div>
        </div>

        {hasProfile ? (
          <div className="space-y-3">
            <div className="rounded-xl border border-[#2A2A2A] bg-[#1E1E1E] p-3">
              <p className="text-[10px] font-semibold text-[#00D084] uppercase tracking-wide mb-1">
                For your goal
              </p>
              <p className="text-sm text-[#F5F5F5] leading-relaxed">{goalMessage}</p>
            </div>
            <div className="rounded-xl border border-[#2A2A2A] bg-[#1E1E1E] p-3">
              <p className="text-[10px] font-semibold text-purple-400 uppercase tracking-wide mb-1">
                Coaching note
              </p>
              <p className="text-sm text-[#F5F5F5] leading-relaxed">{levelNote}</p>
            </div>
          </div>
        ) : (
          <div className="rounded-xl border border-dashed border-[#2A2A2A] bg-[#1E1E1E] p-4 text-center">
            <p className="text-sm text-[#B0B0B0] mb-3">{goalMessage}</p>
            <Button
              asChild
              size="sm"
              variant="outline"
              className="border-[#2A2A2A] text-[#F5F5F5] hover:bg-[#00D084]/10 hover:border-[#00D084]/40 hover:text-[#00D084]"
            >
              <Link to="/fitness-profile">Set Up Profile</Link>
            </Button>
          </div>
        )}
      </Card>
    </motion.div>
  );
}

// ── Exercise stats ────────────────────────────────────────────────────────────

function ExerciseStatsCard({ exercise }: { exercise: ExerciseDetailMetadata }) {
  const stats = [
    {
      label: "Calories / min",
      value: `~${exercise.estimatedCaloriesPerMinute} kcal`,
      icon: Flame,
      color: "text-orange-400",
    },
    {
      label: "Recommended",
      value: `${exercise.recommendedDurationMinutes} min`,
      icon: Clock,
      color: "text-[#00D084]",
    },
    {
      label: "Tracking type",
      value: exercise.isTimeBased ? "Time-Based" : "Rep-Based",
      icon: Timer,
      color: "text-cyan-400",
    },
    {
      label: "AI Method",
      value: exercise.aiTrackingType,
      icon: Brain,
      color: "text-[#00D084]",
    },
    {
      label: "Intensity",
      value: exercise.intensity,
      icon: Zap,
      color: INTENSITY_COLOR[exercise.intensity],
    },
    {
      label: "Difficulty",
      value: exercise.difficulty,
      icon: ListChecks,
      color: "text-[#B0B0B0]",
    },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.4, delay: 0.25 }}
    >
      <Card>
        <SectionTitle icon={BarChart2} title="Exercise Stats" />
        <div className="grid grid-cols-2 gap-2">
          {stats.map((s) => {
            const Icon = s.icon;
            return (
              <div key={s.label} className="rounded-xl border border-[#2A2A2A] bg-[#1E1E1E] p-3">
                <div className="flex items-center gap-1.5 mb-1">
                  <Icon className={`h-3.5 w-3.5 ${s.color}`} />
                  <p className="text-[10px] text-[#B0B0B0] uppercase tracking-wide">{s.label}</p>
                </div>
                <p className="text-sm font-semibold text-[#F5F5F5] leading-tight">{s.value}</p>
              </div>
            );
          })}
        </div>
      </Card>
    </motion.div>
  );
}

// ── Page ──────────────────────────────────────────────────────────────────────

function ExerciseDetailPage() {
  return (
    <ProtectedRoute>
      <ExerciseDetailContent />
    </ProtectedRoute>
  );
}

function ExerciseDetailContent() {
  const { exerciseId } = Route.useParams();
  const navigate = useNavigate();
  const { session } = useAuth();
  const token = session?.access_token ?? "";

  const exercise = useMemo(() => getExerciseById(exerciseId), [exerciseId]);

  // Redirect to workouts if exerciseId is not valid
  useEffect(() => {
    if (!exercise) {
      void navigate({ to: "/workouts" });
    }
  }, [exercise, navigate]);

  const { data: fitnessProfile } = useQuery({
    queryKey: ["fitness-profile"],
    queryFn: () => getFitnessProfile({ data: { accessToken: token } }),
    enabled: !!token,
    staleTime: Infinity,
  });

  const goal = (fitnessProfile?.fitness_goal as FitnessGoal) ?? null;
  const level = (fitnessProfile?.fitness_level as FitnessLevel) ?? null;

  if (!exercise) return null;

  return (
    <div className="min-h-screen bg-[#0D0D0D] text-[#F5F5F5] antialiased">
      <Sidebar activeLabel="Workouts" />
      <div className="md:pl-[280px]">
        <TopNavbar />
        <main className="px-4 md:px-8 py-6 md:py-8 max-w-[1400px] mx-auto space-y-6">
          {/* Back navigation */}
          <motion.div
            initial={{ opacity: 0, x: -12 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.3 }}
          >
            <Link
              to="/workouts"
              className="inline-flex items-center gap-1.5 text-sm text-[#B0B0B0] hover:text-[#00D084] transition"
            >
              <ChevronLeft className="h-4 w-4" />
              Back to Workouts
            </Link>
          </motion.div>

          {/* Header */}
          <ExerciseHeader exercise={exercise} />

          {/* Main content: 2/3 left + 1/3 right on desktop */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left column */}
            <div className="lg:col-span-2 space-y-5">
              <DescriptionCard exercise={exercise} />
              <TargetMusclesCard exercise={exercise} />
              <AIFormTipsCard exercise={exercise} />
              <CommonMistakesCard exercise={exercise} />
            </div>

            {/* Right column */}
            <div className="space-y-5">
              <StartWorkoutCard exercise={exercise} />
              <PersonalizationCard exercise={exercise} goal={goal} level={level} />
              <ExerciseStatsCard exercise={exercise} />
            </div>
          </div>

          {/* Bottom CTA (mobile-friendly redundant button) */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.4 }}
            className="flex flex-col sm:flex-row items-center justify-between gap-4 rounded-2xl border border-[#2A2A2A] bg-[#1A1A1A] p-5"
          >
            <div>
              <p className="font-semibold text-[#F5F5F5]">Ready to train?</p>
              <p className="text-sm text-[#B0B0B0]">
                Launch your AI-powered {exercise.title} session now.
              </p>
            </div>
            <div className="flex items-center gap-3 shrink-0">
              <Button
                asChild
                variant="outline"
                className="border-[#2A2A2A] text-[#F5F5F5] hover:bg-[#00D084]/10 hover:border-[#00D084]/40 hover:text-[#00D084]"
              >
                <Link to="/workouts">Browse Workouts</Link>
              </Button>
              <Button
                asChild
                className="bg-[#00D084] text-[#0D0D0D] hover:bg-[#00D084]/90 font-semibold shadow-[0_0_24px_-8px_#00D084]"
              >
                <a href={`/ai-workout?exercise=${exercise.id}`}>
                  <Play className="h-4 w-4" />
                  Start Workout
                </a>
              </Button>
            </div>
          </motion.div>
        </main>
      </div>
    </div>
  );
}
