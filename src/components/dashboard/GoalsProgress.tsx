import { motion } from "framer-motion";
import { Progress } from "@/components/ui/progress";
import { Award, Flame, Target, Zap } from "lucide-react";

const goals = [
  { label: "Workouts", value: 5, max: 7, suffix: "" },
  { label: "Calories", value: 18500, max: 25000, suffix: "kcal" },
  { label: "Duration", value: 320, max: 420, suffix: "min" },
];

const badges = [
  { label: "7-Day Streak", icon: Flame },
  { label: "Goal Crusher", icon: Target },
  { label: "Top 10%", icon: Award },
  { label: "Power Lifter", icon: Zap },
];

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
          whileInView={{ strokeDashoffset: c - (c * value) / 100 }}
          viewport={{ once: true }}
          transition={{ duration: 1.4, ease: "easeOut" }}
        />
      </svg>
      <div className="absolute text-center">
        <p className="text-3xl font-bold text-[#F5F5F5]">{value}%</p>
        <p className="text-xs text-[#B0B0B0]">Complete</p>
      </div>
    </div>
  );
}

export default function GoalsProgress() {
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
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_auto] gap-8 items-center">
        <div className="space-y-5">
          {goals.map((g) => {
            const pct = Math.round((g.value / g.max) * 100);
            return (
              <div key={g.label}>
                <div className="flex items-center justify-between mb-2 text-sm">
                  <span className="text-[#F5F5F5] font-medium">{g.label}</span>
                  <span className="text-[#B0B0B0]">
                    {g.value.toLocaleString()}/{g.max.toLocaleString()} {g.suffix}{" "}
                    <span className="text-[#00D084]">({pct}%)</span>
                  </span>
                </div>
                <Progress
                  value={pct}
                  className="h-2 bg-[#2A2A2A] [&>div]:bg-[#00D084]"
                />
              </div>
            );
          })}
        </div>
        <BigRing value={74} />
      </div>
      <div className="mt-8 pt-6 border-t border-[#2A2A2A]">
        <p className="text-xs font-medium text-[#B0B0B0] uppercase tracking-wider mb-3">Achievements</p>
        <div className="flex flex-wrap gap-2">
          {badges.map((b) => {
            const Icon = b.icon;
            return (
              <div
                key={b.label}
                className="flex items-center gap-2 rounded-full border border-[#2A2A2A] bg-[#0D0D0D] px-3 py-1.5"
              >
                <Icon className="h-3.5 w-3.5 text-[#00D084]" />
                <span className="text-xs font-medium text-[#F5F5F5]">{b.label}</span>
              </div>
            );
          })}
        </div>
      </div>
    </motion.section>
  );
}