import { motion, AnimatePresence } from "framer-motion";
import { Sparkles, TrendingUp, TrendingDown, Minus } from "lucide-react";
import type { ProgressData } from "@/lib/api/progress.functions";

const EXERCISE_DISPLAY: Record<string, string> = {
  squats: "Squats",
  pushups: "Pushups",
  lunges: "Lunges",
  "jumping-jacks": "Jumping Jacks",
  plank: "Plank",
  "mountain-climbers": "Mountain Climbers",
  situps: "Sit-ups",
  "shoulder-press": "Shoulder Press",
  "bicep-curl": "Bicep Curl",
};

function displayName(id: string): string {
  return EXERCISE_DISPLAY[id] ?? id;
}

function Skeleton({ className }: { className?: string }) {
  return <div className={`animate-pulse rounded-md bg-[#2A2A2A] ${className ?? ""}`} />;
}

function InsightCard({
  exercise,
  metric,
  change,
  unit,
  delay,
}: {
  exercise: string;
  metric: "reps" | "form";
  change: number;
  unit: string;
  delay: number;
}) {
  const improved = change > 0;
  const neutral = change === 0;

  const Icon = neutral ? Minus : improved ? TrendingUp : TrendingDown;
  const colorClass = neutral ? "text-[#B0B0B0]" : improved ? "text-[#00D084]" : "text-red-400";
  const borderClass = neutral
    ? "border-[#2A2A2A]"
    : improved
      ? "border-[#00D084]/20"
      : "border-red-400/20";
  const bgClass = neutral ? "bg-[#1A1A1A]" : improved ? "bg-[#00D084]/5" : "bg-red-400/5";

  const metricLabel = metric === "form" ? "form score" : "max reps";
  const changeAbs = Math.abs(change);
  const direction = improved ? "improved" : "declined";

  const message =
    metric === "form"
      ? `${displayName(exercise)} form score ${direction} ${changeAbs}${unit} this month`
      : `${displayName(exercise)} max reps ${direction} by ${changeAbs} ${unit} this month`;

  return (
    <motion.div
      initial={{ opacity: 0, x: -8 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay, duration: 0.3 }}
      className={`flex items-start gap-3 rounded-xl border ${borderClass} ${bgClass} p-4`}
    >
      <div
        className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-current/10`}
        style={{ color: improved ? "#00D084" : change < 0 ? "#F87171" : "#B0B0B0" }}
      >
        <Icon className={`h-4 w-4 ${colorClass}`} />
      </div>
      <div>
        <p className="text-sm text-[#F5F5F5] leading-snug">{message}</p>
        <p className="mt-0.5 text-xs text-[#B0B0B0]">vs. previous 30 days · {metricLabel}</p>
      </div>
      <span className={`ml-auto shrink-0 text-sm font-bold ${colorClass}`}>
        {improved ? "+" : ""}
        {change}
        {unit}
      </span>
    </motion.div>
  );
}

interface Props {
  data?: ProgressData;
  isLoading: boolean;
}

export default function ImprovementInsights({ data, isLoading }: Props) {
  const improvements = data?.improvements ?? [];
  const hasData = improvements.length > 0;

  // Sort: improvements first, then declines; within each group by abs magnitude
  const sorted = [...improvements].sort((a, b) => {
    if (a.change > 0 && b.change <= 0) return -1;
    if (a.change <= 0 && b.change > 0) return 1;
    return Math.abs(b.change) - Math.abs(a.change);
  });

  return (
    <motion.section
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5 }}
      className="rounded-2xl border border-[#2A2A2A] bg-[#1E1E1E] p-6"
      aria-label="AI improvement tracking"
    >
      <div className="flex items-center gap-2 mb-6">
        <Sparkles className="h-5 w-5 text-[#00D084]" />
        <h2 className="text-lg font-semibold text-[#F5F5F5]">AI Improvement Tracking</h2>
        <span className="ml-auto text-xs text-[#B0B0B0]">vs. last 30 days</span>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-16 w-full rounded-xl" />
          ))}
        </div>
      ) : !hasData ? (
        <div className="py-10 text-center">
          <Sparkles className="h-10 w-10 text-[#2A2A2A] mx-auto mb-3" />
          <p className="text-sm text-[#B0B0B0]">Not enough data to show trends yet.</p>
          <p className="text-xs text-[#B0B0B0]/70 mt-1">
            Complete workouts over 2 months to unlock improvement insights.
          </p>
        </div>
      ) : (
        <AnimatePresence>
          <div className="space-y-3">
            {sorted.map((imp, i) => (
              <InsightCard
                key={`${imp.exercise}-${imp.metric}`}
                exercise={imp.exercise}
                metric={imp.metric}
                change={imp.change}
                unit={imp.unit}
                delay={i * 0.07}
              />
            ))}
          </div>
        </AnimatePresence>
      )}
    </motion.section>
  );
}
