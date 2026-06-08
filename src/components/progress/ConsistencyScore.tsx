import { motion } from "framer-motion";
import { Flame, Trophy, Calendar, Zap } from "lucide-react";
import type { ConsistencyResult, ConsistencyTier } from "@/lib/progress/consistency";

const TIER_CONFIG: Record<
  ConsistencyTier,
  { badge: string; bg: string; border: string; text: string; headline: string; message: string }
> = {
  Elite: {
    badge: "Elite Consistency",
    bg: "bg-[#00D084]/10",
    border: "border-[#00D084]/30",
    text: "text-[#00D084]",
    headline: "Excellent Consistency",
    message: "You're crushing it! Outstanding dedication to your fitness journey.",
  },
  Strong: {
    badge: "Strong Routine",
    bg: "bg-blue-400/10",
    border: "border-blue-400/30",
    text: "text-blue-400",
    headline: "You're building a strong routine",
    message: "Great consistency — keep showing up and the results will follow.",
  },
  Consistent: {
    badge: "Habit Building",
    bg: "bg-purple-400/10",
    border: "border-purple-400/30",
    text: "text-purple-400",
    headline: "Workout habit improving",
    message: "You're developing solid fitness habits. Stay consistent!",
  },
  Building: {
    badge: "Gaining Momentum",
    bg: "bg-amber-400/10",
    border: "border-amber-400/30",
    text: "text-amber-400",
    headline: "Building your routine",
    message: "Every workout counts. Keep showing up and momentum will grow!",
  },
  Beginner: {
    badge: "Getting Started",
    bg: "bg-[#2A2A2A]",
    border: "border-[#2A2A2A]",
    text: "text-[#B0B0B0]",
    headline: "Every journey starts here",
    message: "You've taken the first step. Complete more workouts to build your streak!",
  },
};

function Skeleton({ className }: { className?: string }) {
  return <div className={`animate-pulse rounded-md bg-[#2A2A2A] ${className ?? ""}`} />;
}

function ConsistencyRing({ score, color }: { score: number; color: string }) {
  const r = 60;
  const c = 2 * Math.PI * r;
  const clamped = Math.min(score, 100);
  return (
    <div className="relative flex items-center justify-center">
      <svg width="148" height="148" viewBox="0 0 148 148" className="-rotate-90">
        <circle cx="74" cy="74" r={r} stroke="#2A2A2A" strokeWidth="10" fill="none" />
        <motion.circle
          cx="74"
          cy="74"
          r={r}
          stroke={color}
          strokeWidth="10"
          fill="none"
          strokeLinecap="round"
          strokeDasharray={c}
          initial={{ strokeDashoffset: c }}
          whileInView={{ strokeDashoffset: c - (c * clamped) / 100 }}
          viewport={{ once: true }}
          transition={{ duration: 1.6, ease: "easeOut" }}
        />
      </svg>
      <div className="absolute text-center">
        <motion.p
          className="text-3xl font-bold"
          style={{ color }}
          initial={{ opacity: 0, scale: 0.5 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ type: "spring", stiffness: 200, damping: 14, delay: 0.2 }}
        >
          {clamped}
        </motion.p>
        <p className="text-[10px] text-[#B0B0B0] mt-0.5">/ 100</p>
      </div>
    </div>
  );
}

interface Props {
  result?: ConsistencyResult;
  isLoading: boolean;
  breakdown?: {
    freqPct: number;
    streakPct: number;
    volumePct: number;
    weeklyWorkouts: number;
    weeklyGoal: number;
    currentStreak: number;
    longestStreak: number;
    totalWorkouts: number;
  };
}

export default function ConsistencyScore({ result, isLoading, breakdown }: Props) {
  const tier = result?.tier ?? "Beginner";
  const cfg = TIER_CONFIG[tier];

  const simpleStats = breakdown
    ? [
        {
          icon: Flame,
          iconColor: "text-[#00D084]",
          value: breakdown.currentStreak,
          unit: breakdown.currentStreak === 1 ? "day" : "days",
          label: "Current Streak",
        },
        {
          icon: Calendar,
          iconColor: "text-blue-400",
          value: `${breakdown.weeklyWorkouts}/${breakdown.weeklyGoal}`,
          unit: "",
          label: "This Week",
        },
        {
          icon: Trophy,
          iconColor: "text-amber-400",
          value: breakdown.longestStreak,
          unit: breakdown.longestStreak === 1 ? "day" : "days",
          label: "Best Streak",
        },
      ]
    : [];

  return (
    <motion.section
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5 }}
      className="rounded-2xl border border-[#2A2A2A] bg-[#1E1E1E] p-6 flex flex-col"
      aria-label="Consistency score"
    >
      <div className="flex items-center gap-2 mb-6">
        <Zap className="h-5 w-5 text-[#00D084]" />
        <h2 className="text-lg font-semibold text-[#F5F5F5]">Consistency</h2>
      </div>

      {isLoading ? (
        <div className="flex flex-col items-center gap-5 flex-1">
          <Skeleton className="h-36 w-36 rounded-full" />
          <Skeleton className="h-7 w-40 rounded-full" />
          <div className="w-full space-y-3 mt-2">
            {Array.from({ length: 3 }).map((_, i) => (
              <Skeleton key={i} className="h-12 w-full rounded-xl" />
            ))}
          </div>
        </div>
      ) : (
        <div className="flex flex-col items-center gap-5 flex-1">
          <ConsistencyRing score={result?.score ?? 0} color={result?.color ?? "#B0B0B0"} />

          {/* Tier badge */}
          <div className="text-center">
            <div
              className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-sm font-semibold ${cfg.bg} ${cfg.border} ${cfg.text}`}
            >
              <Zap className="h-3.5 w-3.5" />
              {cfg.badge}
            </div>
            <p className="mt-2 text-sm font-medium text-[#F5F5F5]">{cfg.headline}</p>
            <p className="mt-1 text-xs text-[#B0B0B0] leading-relaxed max-w-[220px] mx-auto">
              {cfg.message}
            </p>
          </div>

          {/* Simple activity stats */}
          {simpleStats.length > 0 && (
            <div className="w-full grid grid-cols-3 gap-2 pt-4 border-t border-[#2A2A2A]">
              {simpleStats.map((stat, i) => (
                <motion.div
                  key={stat.label}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.08 }}
                  className="flex flex-col items-center gap-1 rounded-xl bg-[#1A1A1A] border border-[#2A2A2A] p-3 text-center"
                >
                  <stat.icon className={`h-4 w-4 ${stat.iconColor}`} />
                  <p className="text-base font-bold text-[#F5F5F5] leading-tight">
                    {stat.value}
                    {stat.unit && (
                      <span className="text-[10px] font-normal text-[#B0B0B0] ml-0.5">
                        {stat.unit}
                      </span>
                    )}
                  </p>
                  <p className="text-[10px] text-[#B0B0B0]">{stat.label}</p>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      )}
    </motion.section>
  );
}
