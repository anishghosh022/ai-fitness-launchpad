import { motion } from "framer-motion";
import { BarChart3, Flame, Clock, Sparkles, Dumbbell, Trophy } from "lucide-react";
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

function displayName(id: string | null): string {
  if (!id) return "—";
  return EXERCISE_DISPLAY[id] ?? id;
}

function Skeleton({ className }: { className?: string }) {
  return <div className={`animate-pulse rounded-md bg-[#2A2A2A] ${className ?? ""}`} />;
}

function StatCard({
  icon: Icon,
  iconColor,
  label,
  value,
  unit,
  sub,
  delay,
}: {
  icon: React.ElementType;
  iconColor: string;
  label: string;
  value: string;
  unit: string;
  sub?: string;
  delay: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.35 }}
      whileHover={{ y: -4 }}
      className="rounded-xl border border-[#2A2A2A] bg-[#1A1A1A] p-5 transition-shadow hover:shadow-[0_0_24px_-10px_#00D084]"
    >
      <div className="flex items-center justify-between mb-3">
        <p className="text-sm text-[#B0B0B0]">{label}</p>
        <div className={`flex h-8 w-8 items-center justify-center rounded-lg ${iconColor}`}>
          <Icon className="h-4 w-4" />
        </div>
      </div>
      <p className="text-2xl font-bold text-[#F5F5F5]">
        {value}
        {unit && <span className="ml-1 text-sm font-normal text-[#B0B0B0]">{unit}</span>}
      </p>
      {sub && <p className="mt-1 text-xs text-[#B0B0B0]/70">{sub}</p>}
    </motion.div>
  );
}

interface Props {
  data?: ProgressData;
  isLoading: boolean;
}

export default function AnalyticsOverview({ data, isLoading }: Props) {
  const totalWorkouts = data?.totalWorkouts ?? 0;
  const totalCalories = data?.totalCalories ?? 0;
  const totalMinutes = data?.totalMinutes ?? 0;
  const avgFormScore = data?.avgFormScore ?? null;
  const mostPerformed = data?.mostPerformed ?? null;
  const strongestExercise = data?.strongestExercise ?? null;

  const roundedMinutes = Math.round(totalMinutes);
  const totalHours = Math.floor(roundedMinutes / 60);
  const remainingMins = roundedMinutes % 60;
  const durationDisplay =
    totalHours > 0 ? `${totalHours}h ${remainingMins}m` : `${roundedMinutes}m`;

  const stats = [
    {
      icon: Dumbbell,
      iconColor: "bg-purple-400/10 text-purple-400",
      label: "Total Workouts",
      value: String(totalWorkouts),
      unit: "",
      sub: "All time",
      delay: 0,
    },
    {
      icon: Flame,
      iconColor: "bg-orange-400/10 text-orange-400",
      label: "Total Calories",
      value: totalCalories.toLocaleString(),
      unit: "kcal",
      sub: "All time",
      delay: 0.06,
    },
    {
      icon: Clock,
      iconColor: "bg-blue-400/10 text-blue-400",
      label: "Active Time",
      value: durationDisplay,
      unit: "",
      sub: "Total minutes trained",
      delay: 0.12,
    },
    {
      icon: Sparkles,
      iconColor: "bg-[#00D084]/10 text-[#00D084]",
      label: "Avg Form Score",
      value: avgFormScore !== null ? String(avgFormScore) : "N/A",
      unit: avgFormScore !== null ? "%" : "",
      sub:
        avgFormScore !== null
          ? avgFormScore >= 85
            ? "Excellent technique"
            : avgFormScore >= 70
              ? "Good form"
              : "Keep practising"
          : "Complete AI workouts",
      delay: 0.18,
    },
  ];

  return (
    <motion.section
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5 }}
      className="rounded-2xl border border-[#2A2A2A] bg-[#1E1E1E] p-6"
      aria-label="Analytics overview"
    >
      <div className="flex items-center gap-2 mb-6">
        <BarChart3 className="h-5 w-5 text-[#00D084]" />
        <h2 className="text-lg font-semibold text-[#F5F5F5]">Analytics Overview</h2>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-28 rounded-xl" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          {stats.map((s) => (
            <StatCard key={s.label} {...s} />
          ))}
        </div>
      )}

      {/* Highlights row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-[#2A2A2A]">
        <motion.div
          initial={{ opacity: 0, x: -8 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.3 }}
          className="rounded-xl border border-[#2A2A2A] bg-[#1A1A1A] p-4"
        >
          <p className="text-xs text-[#B0B0B0] uppercase tracking-wide mb-2">Most Performed</p>
          {isLoading ? (
            <Skeleton className="h-6 w-32" />
          ) : (
            <div className="flex items-center gap-2">
              <Dumbbell className="h-4 w-4 text-[#00D084]" />
              <p className="text-sm font-semibold text-[#F5F5F5]">{displayName(mostPerformed)}</p>
            </div>
          )}
        </motion.div>
        <motion.div
          initial={{ opacity: 0, x: 8 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.36 }}
          className="rounded-xl border border-[#2A2A2A] bg-[#1A1A1A] p-4"
        >
          <p className="text-xs text-[#B0B0B0] uppercase tracking-wide mb-2">Strongest Exercise</p>
          {isLoading ? (
            <Skeleton className="h-6 w-32" />
          ) : (
            <div className="flex items-center gap-2">
              <Trophy className="h-4 w-4 text-amber-400" />
              <p className="text-sm font-semibold text-[#F5F5F5]">
                {displayName(strongestExercise)}
              </p>
            </div>
          )}
        </motion.div>
      </div>
    </motion.section>
  );
}
