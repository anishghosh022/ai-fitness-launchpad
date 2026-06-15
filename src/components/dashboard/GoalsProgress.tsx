import { motion } from "framer-motion";
import { Award, Flame, Target, Zap, Clock, Dumbbell, Timer } from "lucide-react";
import type { DashboardStats } from "@/lib/api/user.functions";

const WEEKLY_WORKOUT_GOAL = 5;
const WEEKLY_CALORIE_GOAL = 2000;
const WEEKLY_MINUTES_GOAL = 150;

function Skeleton({ className }: { className?: string }) {
  return (
    <div
      className={`animate-pulse rounded-xl ${className ?? ""}`}
      style={{ background: "rgba(255,255,255,0.05)" }}
    />
  );
}

// ── Compact radial ring (right-column) ────────────────────────────────────────

function GlowRing({ value }: { value: number }) {
  const r = 50;
  const c = 2 * Math.PI * r;
  const capped = Math.min(value, 100);

  const strokeColor = capped >= 80 ? "#00D084" : capped >= 50 ? "#F59E0B" : "#8B5CF6";

  return (
    <div className="relative flex items-center justify-center">
      {/* Pulsing ambient blob */}
      <motion.div
        animate={{ scale: [1, 1.12, 1], opacity: [0.08, 0.18, 0.08] }}
        transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
        className="absolute rounded-full blur-2xl pointer-events-none"
        style={{ width: 108, height: 108, background: strokeColor }}
      />

      <svg
        width="120"
        height="120"
        viewBox="0 0 120 120"
        className="-rotate-90"
        style={{
          filter: `drop-shadow(0 0 16px ${strokeColor}55) drop-shadow(0 0 5px ${strokeColor}33)`,
        }}
      >
        <circle cx="60" cy="60" r={r} stroke="rgba(255,255,255,0.07)" strokeWidth="9" fill="none" />
        <motion.circle
          cx="60"
          cy="60"
          r={r}
          stroke={strokeColor}
          strokeWidth="9"
          fill="none"
          strokeLinecap="round"
          strokeDasharray={c}
          initial={{ strokeDashoffset: c }}
          whileInView={{ strokeDashoffset: c - (c * capped) / 100 }}
          viewport={{ once: true }}
          transition={{ duration: 1.9, ease: "easeOut" }}
        />
      </svg>

      {/* Center text */}
      <div className="absolute flex flex-col items-center">
        <span
          className="font-bold text-white leading-none"
          style={{ fontSize: 28, letterSpacing: "-0.03em" }}
        >
          {capped}%
        </span>
        <span
          style={{
            fontSize: 10,
            color: "rgba(255,255,255,0.42)",
            letterSpacing: "0.05em",
            marginTop: 4,
          }}
        >
          Complete
        </span>
      </div>
    </div>
  );
}

// ── Compact goal row ───────────────────────────────────────────────────────────

interface GoalRowProps {
  icon: React.ElementType;
  label: string;
  fraction: string;
  pct: number;
  glowColor: string;
  gradientFrom: string;
  gradientTo: string;
  iconColor: string;
  delay: number;
}

function GoalRow({
  icon: Icon,
  label,
  fraction,
  pct,
  glowColor,
  gradientFrom,
  gradientTo,
  iconColor,
  delay,
}: GoalRowProps) {
  const capped = Math.min(pct, 100);
  const exceeded = pct >= 100;

  return (
    <motion.div
      initial={{ opacity: 0, x: -8 }}
      whileInView={{ opacity: 1, x: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.35, delay }}
    >
      {/* Label row */}
      <div className="flex items-center justify-between mb-1.5">
        <div className="flex items-center gap-1.5">
          <Icon style={{ width: 12, height: 12 }} className={iconColor} />
          <span style={{ fontSize: 13, fontWeight: 500, color: "rgba(255,255,255,0.65)" }}>
            {label}
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          <span
            className="tabular-nums"
            style={{ fontSize: 11, color: "rgba(255,255,255,0.38)", fontWeight: 500 }}
          >
            {fraction}
          </span>
          <span
            className="rounded-full tabular-nums font-semibold shrink-0"
            style={{
              fontSize: 10,
              padding: "2px 6px",
              background: exceeded ? `${glowColor}1A` : "rgba(255,255,255,0.06)",
              color: exceeded ? glowColor : "rgba(255,255,255,0.35)",
              border: `1px solid ${exceeded ? glowColor + "28" : "rgba(255,255,255,0.08)"}`,
            }}
          >
            ({capped}%)
          </span>
        </div>
      </div>

      {/* Progress bar */}
      <div
        className="h-[3px] rounded-full overflow-hidden"
        style={{ background: "rgba(255,255,255,0.06)" }}
      >
        <motion.div
          className="h-full rounded-full"
          style={{ background: `linear-gradient(90deg, ${gradientFrom}, ${gradientTo})` }}
          initial={{ width: "0%" }}
          whileInView={{ width: `${capped}%` }}
          viewport={{ once: true }}
          transition={{ duration: 1.2, ease: "easeOut", delay: delay + 0.15 }}
        />
      </div>
    </motion.div>
  );
}

// ── Achievement chip ───────────────────────────────────────────────────────────

const ACHIEVEMENT_BADGES = [
  {
    label: "Goal Crusher",
    icon: Target,
    threshold: (s: DashboardStats) => s.weeklyWorkouts >= WEEKLY_WORKOUT_GOAL,
  },
  {
    label: "7-Day Streak",
    icon: Flame,
    threshold: (s: DashboardStats) => s.currentStreak >= 7,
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
  {
    label: "Top 10%",
    icon: Award,
    threshold: (s: DashboardStats) => s.totalWorkouts >= 50,
  },
];

function AchievementChip({
  icon: Icon,
  label,
  earned,
}: {
  icon: React.ElementType;
  label: string;
  earned: boolean;
}) {
  return (
    <motion.div
      whileHover={earned ? { scale: 1.05, transition: { duration: 0.18 } } : undefined}
      className="flex items-center gap-1.5 rounded-full"
      style={{
        padding: "4px 9px",
        background: earned
          ? "linear-gradient(135deg, rgba(0,208,132,0.12) 0%, rgba(0,208,132,0.05) 100%)"
          : "rgba(255,255,255,0.03)",
        border: `1px solid ${earned ? "rgba(0,208,132,0.22)" : "rgba(255,255,255,0.06)"}`,
        opacity: earned ? 1 : 0.38,
        backdropFilter: "blur(8px)",
        cursor: earned ? "default" : "not-allowed",
      }}
    >
      <Icon
        style={{ width: 11, height: 11 }}
        className={earned ? "text-[#00D084]" : "text-white/25"}
      />
      <span
        style={{
          fontSize: 11,
          fontWeight: 600,
          color: earned ? "rgba(255,255,255,0.72)" : "rgba(255,255,255,0.28)",
          letterSpacing: "0.01em",
        }}
      >
        {label}
      </span>
    </motion.div>
  );
}

// ── Export ────────────────────────────────────────────────────────────────────

interface Props {
  stats?: DashboardStats;
  isLoading: boolean;
}

export default function GoalsProgress({ stats, isLoading }: Props) {
  const workoutPct = stats ? Math.round((stats.weeklyWorkouts / WEEKLY_WORKOUT_GOAL) * 100) : 0;
  const caloriePct = stats ? Math.round((stats.weeklyCalories / WEEKLY_CALORIE_GOAL) * 100) : 0;
  const minutesPct = stats ? Math.round((stats.weeklyMinutes / WEEKLY_MINUTES_GOAL) * 100) : 0;
  const overallPct = Math.round((workoutPct + caloriePct + minutesPct) / 3);

  const weeklyWorkouts = stats?.weeklyWorkouts ?? 0;
  const weeklyCalories = stats?.weeklyCalories ?? 0;
  const weeklyMinutes = Math.round(stats?.weeklyMinutes ?? 0);

  const goalRows: GoalRowProps[] = [
    {
      icon: Dumbbell,
      label: "Workouts",
      fraction: `${weeklyWorkouts}/${WEEKLY_WORKOUT_GOAL}`,
      pct: workoutPct,
      gradientFrom: "#00D084",
      gradientTo: "#00F0A0",
      glowColor: "#00D084",
      iconColor: "text-[#00D084]",
      delay: 0,
    },
    {
      icon: Flame,
      label: "Calories",
      fraction: `${weeklyCalories.toLocaleString()}/${WEEKLY_CALORIE_GOAL.toLocaleString()} kcal`,
      pct: caloriePct,
      gradientFrom: "#F59E0B",
      gradientTo: "#FCD34D",
      glowColor: "#F59E0B",
      iconColor: "text-amber-400",
      delay: 0.06,
    },
    {
      icon: Timer,
      label: "Duration",
      fraction: `${weeklyMinutes}/${WEEKLY_MINUTES_GOAL} min`,
      pct: minutesPct,
      gradientFrom: "#8B5CF6",
      gradientTo: "#C084FC",
      glowColor: "#8B5CF6",
      iconColor: "text-purple-400",
      delay: 0.12,
    },
  ];

  const earnedSet = stats
    ? new Set(ACHIEVEMENT_BADGES.filter((b) => b.threshold(stats)).map((b) => b.label))
    : new Set<string>();

  return (
    <motion.section
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5 }}
      className="relative rounded-3xl overflow-hidden"
      style={{
        background:
          "linear-gradient(160deg, rgba(255,255,255,0.058) 0%, rgba(255,255,255,0.022) 100%)",
        border: "1px solid rgba(255,255,255,0.08)",
        backdropFilter: "blur(20px)",
        boxShadow: "0 8px 48px rgba(0,0,0,0.38), inset 0 1px 0 rgba(255,255,255,0.07)",
      }}
      aria-label="Your goals"
    >
      {/* Header */}
      <div
        className="flex items-center px-5 py-4"
        style={{ borderBottom: "1px solid rgba(255,255,255,0.055)" }}
      >
        <h2
          className="text-white font-semibold leading-none"
          style={{ fontSize: 18, letterSpacing: "-0.015em" }}
        >
          Your Goals
        </h2>
      </div>

      {/* Body */}
      <div className="relative px-5 py-5">
        {isLoading ? (
          <div className="space-y-4">
            <div className="flex gap-4">
              <div className="flex-1 space-y-3">
                <Skeleton className="h-8 w-full" />
                <Skeleton className="h-8 w-full" />
                <Skeleton className="h-8 w-full" />
              </div>
              <Skeleton className="h-[120px] w-[120px] shrink-0 rounded-full" />
            </div>
            <Skeleton className="h-14 w-full mt-4" />
          </div>
        ) : (
          <>
            {/* Goals list + Ring */}
            <div className="flex items-center gap-5">
              {/* Goal rows */}
              <div className="flex-1 flex flex-col gap-[14px] min-w-0">
                {goalRows.map((row) => (
                  <GoalRow key={row.label} {...row} />
                ))}
              </div>

              {/* Ring */}
              <div className="shrink-0 flex items-center justify-center">
                <GlowRing value={overallPct} />
              </div>
            </div>

            {/* Achievements */}
            <div className="mt-4 pt-4" style={{ borderTop: "1px solid rgba(255,255,255,0.055)" }}>
              <p
                className="font-semibold mb-2.5"
                style={{
                  fontSize: 10,
                  color: "rgba(255,255,255,0.28)",
                  letterSpacing: "0.1em",
                  textTransform: "uppercase",
                }}
              >
                Achievements
              </p>
              <div className="flex flex-wrap gap-1.5">
                {ACHIEVEMENT_BADGES.map((b) => (
                  <AchievementChip
                    key={b.label}
                    icon={b.icon}
                    label={b.label}
                    earned={earnedSet.has(b.label)}
                  />
                ))}
              </div>
            </div>
          </>
        )}

        {/* Ambient bottom glow */}
        <div
          className="absolute bottom-0 left-0 right-0 pointer-events-none"
          style={{
            height: 70,
            background:
              "radial-gradient(ellipse at 50% 100%, rgba(0,208,132,0.045), transparent 70%)",
          }}
        />
      </div>
    </motion.section>
  );
}
