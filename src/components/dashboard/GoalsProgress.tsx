import { motion } from "framer-motion";
import { Progress } from "@/components/ui/progress";
import { Award, Flame, Target, Zap, Clock } from "lucide-react";
import type { DashboardStats } from "@/lib/api/user.functions";

// Weekly fitness targets
const WEEKLY_WORKOUT_GOAL = 5;
const WEEKLY_CALORIE_GOAL = 2000;
const WEEKLY_MINUTES_GOAL = 150; // WHO recommendation

function Skeleton({ className }: { className?: string }) {
  return <div className={`animate-pulse rounded-md bg-[#2A2A2A] ${className ?? ""}`} />;
}

function BigRing({ value }: { value: number }) {
  const r = 60;
  const c = 2 * Math.PI * r;
  return (
    <div className="relative flex items-center justify-center">
      <svg width="160" height="160" viewBox="0 0 160 160" className="-rotate-90">
        <circle cx="80" cy="80" r={r} stroke="#2A2A2A" strokeWidth="10" fill="none" />
        <motion.circle
          cx="80"
          cy="80"
          r={r}
          stroke="#00D084"
          strokeWidth="10"
          fill="none"
          strokeLinecap="round"
          strokeDasharray={c}
          initial={{ strokeDashoffset: c }}
          whileInView={{ strokeDashoffset: c - (c * Math.min(value, 100)) / 100 }}
          viewport={{ once: true }}
          transition={{ duration: 1.4, ease: "easeOut" }}
        />
      </svg>
      <div className="absolute text-center">
        <p className="text-3xl font-bold text-[#F5F5F5]">{Math.min(value, 100)}%</p>
        <p className="text-xs text-[#B0B0B0]">Complete</p>
      </div>
    </div>
  );
}

const ACHIEVEMENT_BADGES = [
  { label: "7-Day Streak", icon: Flame, threshold: (s: DashboardStats) => s.currentStreak >= 7 },
  {
    label: "Goal Crusher",
    icon: Target,
    threshold: (s: DashboardStats) => s.weeklyWorkouts >= WEEKLY_WORKOUT_GOAL,
  },
  {
    label: "Calorie King",
    icon: Zap,
    threshold: (s: DashboardStats) => s.weeklyCalories >= WEEKLY_CALORIE_GOAL,
  },
  {
    label: "Time Master",
    icon: Clock,
    threshold: (s: DashboardStats) => s.weeklyMinutes >= WEEKLY_MINUTES_GOAL,
  },
  { label: "Top 10%", icon: Award, threshold: (s: DashboardStats) => s.totalWorkouts >= 50 },
];

interface Props {
  stats?: DashboardStats;
  isLoading: boolean;
}

export default function GoalsProgress({ stats, isLoading }: Props) {
  const workoutPct = stats ? Math.round((stats.weeklyWorkouts / WEEKLY_WORKOUT_GOAL) * 100) : 0;
  const caloriePct = stats ? Math.round((stats.weeklyCalories / WEEKLY_CALORIE_GOAL) * 100) : 0;
  const minutesPct = stats ? Math.round((stats.weeklyMinutes / WEEKLY_MINUTES_GOAL) * 100) : 0;
  const overallPct = Math.round((workoutPct + caloriePct + minutesPct) / 3);

  const goals = [
    {
      label: "Workouts",
      value: stats?.weeklyWorkouts ?? 0,
      max: WEEKLY_WORKOUT_GOAL,
      suffix: "",
      pct: workoutPct,
    },
    {
      label: "Calories",
      value: stats?.weeklyCalories ?? 0,
      max: WEEKLY_CALORIE_GOAL,
      suffix: "kcal",
      pct: caloriePct,
    },
    {
      label: "Duration",
      value: Math.round(stats?.weeklyMinutes ?? 0),
      max: WEEKLY_MINUTES_GOAL,
      suffix: "min",
      pct: minutesPct,
    },
  ];

  const earnedBadges = stats ? ACHIEVEMENT_BADGES.filter((b) => b.threshold(stats)) : [];

  return (
    <motion.section
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5 }}
      className="rounded-2xl border border-[#2A2A2A] bg-[#1E1E1E] p-6"
      aria-label="Your goals"
    >
      <h2 className="text-lg font-semibold text-[#F5F5F5] mb-6">Your Goals</h2>

      {isLoading ? (
        <div className="space-y-5">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-10 w-full" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_auto] gap-8 items-center">
          <div className="space-y-5">
            {goals.map((g) => (
              <div key={g.label}>
                <div className="flex items-center justify-between mb-2 text-sm">
                  <span className="text-[#F5F5F5] font-medium">{g.label}</span>
                  <span className="text-[#B0B0B0]">
                    {g.value.toLocaleString()}/{g.max.toLocaleString()}
                    {g.suffix ? ` ${g.suffix}` : ""}
                    {"  "}
                    <span className="text-[#00D084]">({Math.min(g.pct, 100)}%)</span>
                  </span>
                </div>
                <Progress
                  value={Math.min(g.pct, 100)}
                  className="h-2 bg-[#2A2A2A] [&>div]:bg-[#00D084]"
                />
              </div>
            ))}
          </div>
          <BigRing value={overallPct} />
        </div>
      )}

      <div className="mt-8 pt-6 border-t border-[#2A2A2A]">
        <p className="text-xs font-medium text-[#B0B0B0] uppercase tracking-wider mb-3">
          Achievements
        </p>
        {isLoading ? (
          <div className="flex gap-2">
            {Array.from({ length: 3 }).map((_, i) => (
              <Skeleton key={i} className="h-7 w-28 rounded-full" />
            ))}
          </div>
        ) : earnedBadges.length === 0 ? (
          <p className="text-xs text-[#B0B0B0]">Complete your weekly goals to earn badges.</p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {earnedBadges.map((b) => {
              const Icon = b.icon;
              return (
                <div
                  key={b.label}
                  className="flex items-center gap-2 rounded-full border border-[#00D084]/30 bg-[#00D084]/5 px-3 py-1.5"
                >
                  <Icon className="h-3.5 w-3.5 text-[#00D084]" />
                  <span className="text-xs font-medium text-[#F5F5F5]">{b.label}</span>
                </div>
              );
            })}
            {/* Show locked badges in muted style */}
            {ACHIEVEMENT_BADGES.filter((b) => !b.threshold(stats!)).map((b) => {
              const Icon = b.icon;
              return (
                <div
                  key={b.label}
                  className="flex items-center gap-2 rounded-full border border-[#2A2A2A] bg-[#0D0D0D] px-3 py-1.5 opacity-40"
                >
                  <Icon className="h-3.5 w-3.5 text-[#B0B0B0]" />
                  <span className="text-xs font-medium text-[#B0B0B0]">{b.label}</span>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </motion.section>
  );
}
