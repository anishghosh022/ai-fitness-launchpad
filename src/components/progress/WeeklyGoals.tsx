import { motion } from "framer-motion";
import { Target, Dumbbell, Flame, Clock } from "lucide-react";
import { Progress } from "@/components/ui/progress";
import type { WeeklyGoals } from "@/lib/progress/goals";
import type { DashboardStats } from "@/lib/api/user.functions";
import { getLast7DaysRange } from "@/lib/utils";

const GOAL_LABEL_COLORS: Record<string, string> = {
  "Fat Loss": "text-orange-400 bg-orange-400/10 border-orange-400/20",
  "Muscle Gain": "text-purple-400 bg-purple-400/10 border-purple-400/20",
  Endurance: "text-blue-400 bg-blue-400/10 border-blue-400/20",
  "General Fitness": "text-[#00D084] bg-[#00D084]/10 border-[#00D084]/20",
};

function Skeleton({ className }: { className?: string }) {
  return <div className={`animate-pulse rounded-md bg-[#2A2A2A] ${className ?? ""}`} />;
}

function pctMotivation(pct: number): { text: string; color: string } {
  if (pct >= 100) return { text: "Goal crushed!", color: "text-[#00D084]" };
  if (pct >= 75) return { text: "Almost there!", color: "text-[#00D084]" };
  if (pct >= 50) return { text: "Great progress!", color: "text-blue-400" };
  if (pct >= 25) return { text: "Keep going!", color: "text-amber-400" };
  return { text: "Start today!", color: "text-[#B0B0B0]" };
}

function OverallRing({ value }: { value: number }) {
  const r = 44;
  const c = 2 * Math.PI * r;
  const clamped = Math.min(value, 100);
  return (
    <div className="relative flex items-center justify-center shrink-0">
      <svg width="112" height="112" viewBox="0 0 112 112" className="-rotate-90">
        <circle cx="56" cy="56" r={r} stroke="#2A2A2A" strokeWidth="8" fill="none" />
        <motion.circle
          cx="56"
          cy="56"
          r={r}
          stroke="#00D084"
          strokeWidth="8"
          fill="none"
          strokeLinecap="round"
          strokeDasharray={c}
          initial={{ strokeDashoffset: c }}
          whileInView={{ strokeDashoffset: c - (c * clamped) / 100 }}
          viewport={{ once: true }}
          transition={{ duration: 1.4, ease: "easeOut" }}
        />
      </svg>
      <div className="absolute text-center">
        <p className="text-xl font-bold text-[#F5F5F5]">{clamped}%</p>
        <p className="text-[9px] text-[#B0B0B0] mt-0.5">Done</p>
      </div>
    </div>
  );
}

interface GoalRowProps {
  icon: React.ElementType;
  iconColor: string;
  label: string;
  humanLabel: string;
  pct: number;
  delay: number;
}

function GoalRow({ icon: Icon, iconColor, label, humanLabel, pct, delay }: GoalRowProps) {
  const { text: motivText, color: motivColor } = pctMotivation(pct);
  const clamped = Math.min(pct, 100);

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.3 }}
      className="space-y-2"
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className={`flex h-7 w-7 items-center justify-center rounded-lg ${iconColor}`}>
            <Icon className="h-3.5 w-3.5" />
          </div>
          <span className="text-sm font-medium text-[#F5F5F5]">{label}</span>
        </div>
        <span className={`text-xs font-semibold ${motivColor}`}>{motivText}</span>
      </div>
      <Progress value={clamped} className="h-2.5 bg-[#2A2A2A] [&>div]:bg-[#00D084]" />
      <p className="text-xs text-[#B0B0B0]">{humanLabel}</p>
    </motion.div>
  );
}

interface Props {
  weeklyGoals: WeeklyGoals;
  stats?: DashboardStats;
  isLoading: boolean;
}

export default function WeeklyGoals({ weeklyGoals, stats, isLoading }: Props) {
  const workoutPct = stats ? Math.round((stats.weeklyWorkouts / weeklyGoals.workouts) * 100) : 0;
  const caloriePct = stats
    ? Math.round((stats.weeklyCalories / weeklyGoals.caloriesKcal) * 100)
    : 0;
  const minutesPct = stats
    ? Math.round((stats.weeklyMinutes / weeklyGoals.activeMinutes) * 100)
    : 0;
  const overallPct = Math.min(Math.round((workoutPct + caloriePct + minutesPct) / 3), 100);

  const caloriesRemaining = Math.max(
    weeklyGoals.caloriesKcal - (stats?.weeklyCalories ?? 0),
    0,
  );
  const minutesRemaining = Math.max(
    weeklyGoals.activeMinutes - (stats?.weeklyMinutes ?? 0),
    0,
  );

  const goals: GoalRowProps[] = [
    {
      icon: Dumbbell,
      iconColor: "bg-purple-400/10 text-purple-400",
      label: "Workouts",
      humanLabel:
        Math.min(stats?.weeklyWorkouts ?? 0, weeklyGoals.workouts) === weeklyGoals.workouts
          ? `All ${weeklyGoals.workouts} workouts completed`
          : `${stats?.weeklyWorkouts ?? 0} of ${weeklyGoals.workouts} workouts completed`,
      pct: workoutPct,
      delay: 0,
    },
    {
      icon: Flame,
      iconColor: "bg-orange-400/10 text-orange-400",
      label: "Calories Burned",
      humanLabel:
        caloriePct >= 100
          ? `${weeklyGoals.caloriesKcal.toLocaleString()} kcal goal reached`
          : `${caloriesRemaining.toLocaleString()} kcal remaining`,
      pct: caloriePct,
      delay: 0.06,
    },
    {
      icon: Clock,
      iconColor: "bg-blue-400/10 text-blue-400",
      label: "Active Time",
      humanLabel:
        minutesPct >= 100
          ? `${weeklyGoals.activeMinutes} min goal reached`
          : `${Math.round(minutesRemaining)} min remaining of ${weeklyGoals.activeMinutes} min`,
      pct: minutesPct,
      delay: 0.12,
    },
  ];

  const badgeClass =
    GOAL_LABEL_COLORS[weeklyGoals.label] ?? "text-[#00D084] bg-[#00D084]/10 border-[#00D084]/20";
  const weekRange = getLast7DaysRange();

  return (
    <motion.section
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5 }}
      className="rounded-2xl border border-[#2A2A2A] bg-[#1E1E1E] p-6"
      aria-label="Weekly goals"
    >
      {/* Header */}
      <div className="flex items-start justify-between mb-6 gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Target className="h-5 w-5 text-[#00D084]" />
            <h2 className="text-lg font-semibold text-[#F5F5F5]">Weekly Goals</h2>
          </div>
          <p className="mt-1 text-xs text-[#B0B0B0]">{weekRange}</p>
        </div>
        <span className={`shrink-0 text-xs font-semibold px-2.5 py-1 rounded-full border ${badgeClass}`}>
          {weeklyGoals.label}
        </span>
      </div>

      {isLoading ? (
        <div className="space-y-6">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-14 w-full" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_auto] gap-8 items-center">
          <div className="space-y-6">
            {goals.map((g) => (
              <GoalRow key={g.label} {...g} />
            ))}
          </div>
          <OverallRing value={overallPct} />
        </div>
      )}

      {!isLoading && overallPct >= 100 && (
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="mt-6 rounded-xl border border-[#00D084]/30 bg-[#00D084]/5 px-4 py-3 text-sm text-[#00D084] font-medium text-center"
        >
          All weekly goals crushed! Rest up or push for more.
        </motion.div>
      )}
    </motion.section>
  );
}
