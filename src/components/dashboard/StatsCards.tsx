import { motion } from "framer-motion";
import { Flame, Dumbbell, TrendingUp, Sparkles } from "lucide-react";
import type { DashboardStats } from "@/lib/api/user.functions";

function Skeleton({ className }: { className?: string }) {
  return <div className={`animate-pulse rounded-md bg-[#2A2A2A] ${className ?? ""}`} />;
}

function ProgressRing({ value }: { value: number }) {
  const r = 22;
  const c = 2 * Math.PI * r;
  return (
    <svg width="56" height="56" viewBox="0 0 56 56" className="-rotate-90">
      <circle cx="28" cy="28" r={r} stroke="#2A2A2A" strokeWidth="4" fill="none" />
      <motion.circle
        cx="28"
        cy="28"
        r={r}
        stroke="#00D084"
        strokeWidth="4"
        fill="none"
        strokeLinecap="round"
        strokeDasharray={c}
        initial={{ strokeDashoffset: c }}
        animate={{ strokeDashoffset: c - (c * value) / 100 }}
        transition={{ duration: 1.4, ease: "easeOut" }}
      />
    </svg>
  );
}

interface Props {
  stats?: DashboardStats;
  isLoading: boolean;
}

export default function StatsCards({ stats, isLoading }: Props) {
  const formScore = stats?.avgFormScore ?? null;
  const formPct = formScore ?? 0;

  const cards = [
    {
      title: "Calories Burned",
      value: stats ? stats.weeklyCalories.toLocaleString() : "—",
      unit: "kcal",
      trend: stats ? (stats.weeklyCalories > 0 ? "This week" : "Complete a workout!") : "",
      icon: Flame,
      variant: "trend" as const,
    },
    {
      title: "Workout Streak",
      value: stats ? String(stats.currentStreak) : "—",
      unit: "Days",
      trend: stats
        ? stats.currentStreak >= 7
          ? "Elite consistency!"
          : stats.currentStreak > 0
            ? "Keep it going!"
            : "Start your streak today"
        : "",
      icon: Flame,
      variant: "flicker" as const,
    },
    {
      title: "Total Workouts",
      value: stats ? String(stats.totalWorkouts) : "—",
      unit: "",
      trend: stats
        ? stats.weeklyWorkouts > 0
          ? `+${stats.weeklyWorkouts} this week`
          : "Log a session"
        : "",
      icon: Dumbbell,
      variant: "trend" as const,
    },
    {
      title: "AI Form Score",
      value: formScore !== null ? String(formScore) : "N/A",
      unit: formScore !== null ? "%" : "",
      trend:
        formScore !== null
          ? formScore >= 85
            ? "Excellent technique"
            : formScore >= 70
              ? "Good — keep refining"
              : "Focus on form"
          : "Complete an AI workout",
      icon: Sparkles,
      variant: "ring" as const,
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {cards.map((s, i) => {
        const Icon = s.icon;
        return (
          <motion.div
            key={s.title}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.08, duration: 0.4 }}
            whileHover={{ y: -4 }}
            className="group relative rounded-2xl border border-[#2A2A2A] bg-[#1E1E1E] p-6 transition-shadow hover:shadow-[0_0_32px_-12px_#00D084]"
          >
            <div className="flex items-start justify-between">
              <div className="flex-1 min-w-0">
                <p className="text-sm text-[#B0B0B0]">{s.title}</p>
                {isLoading ? (
                  <Skeleton className="mt-2 h-9 w-24" />
                ) : (
                  <p className="mt-2 text-3xl font-bold text-[#F5F5F5]">
                    {s.value}
                    {s.unit && (
                      <span className="ml-1 text-base font-medium text-[#B0B0B0]">{s.unit}</span>
                    )}
                  </p>
                )}
              </div>
              {s.variant === "ring" ? (
                isLoading ? (
                  <Skeleton className="h-14 w-14 rounded-full" />
                ) : (
                  <ProgressRing value={formPct} />
                )
              ) : (
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#00D084]/10 shrink-0">
                  <motion.div
                    animate={
                      s.variant === "flicker"
                        ? { opacity: [1, 0.6, 1], scale: [1, 1.08, 1] }
                        : undefined
                    }
                    transition={
                      s.variant === "flicker" ? { duration: 1.6, repeat: Infinity } : undefined
                    }
                  >
                    <Icon className="h-5 w-5 text-[#00D084]" />
                  </motion.div>
                </div>
              )}
            </div>
            <div className="mt-4 flex items-center gap-1 text-xs text-[#00D084]">
              {s.variant === "trend" && !isLoading && <TrendingUp className="h-3.5 w-3.5" />}
              {isLoading ? <Skeleton className="h-3 w-28" /> : <span>{s.trend}</span>}
            </div>
          </motion.div>
        );
      })}
    </div>
  );
}
