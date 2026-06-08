import { motion } from "framer-motion";
import { Medal, Star, TrendingUp } from "lucide-react";
import type { ProgressData } from "@/lib/api/progress.functions";

// Canonical exercise display info
const EXERCISE_META: Record<string, { label: string; category: string; isTimeBased: boolean }> = {
  squats: { label: "Squats", category: "Full Body", isTimeBased: false },
  pushups: { label: "Pushups", category: "Strength", isTimeBased: false },
  lunges: { label: "Lunges", category: "Full Body", isTimeBased: false },
  "jumping-jacks": { label: "Jumping Jacks", category: "HIIT", isTimeBased: false },
  plank: { label: "Plank", category: "Core", isTimeBased: true },
  "mountain-climbers": { label: "Mountain Climbers", category: "HIIT", isTimeBased: false },
  situps: { label: "Sit-ups", category: "Core", isTimeBased: false },
  "shoulder-press": { label: "Shoulder Press", category: "Strength", isTimeBased: false },
  "bicep-curl": { label: "Bicep Curl", category: "Strength", isTimeBased: false },
};

const CATEGORY_COLORS: Record<string, string> = {
  "Full Body": "text-blue-400",
  Strength: "text-purple-400",
  HIIT: "text-orange-400",
  Core: "text-amber-400",
};

function Skeleton({ className }: { className?: string }) {
  return <div className={`animate-pulse rounded-md bg-[#2A2A2A] ${className ?? ""}`} />;
}

function PRCard({
  exerciseId,
  maxReps,
  bestFormScore,
  delay,
}: {
  exerciseId: string;
  maxReps: number;
  bestFormScore: number | null;
  delay: number;
}) {
  const meta = EXERCISE_META[exerciseId] ?? {
    label: exerciseId,
    category: "General",
    isTimeBased: false,
  };
  const repLabel = meta.isTimeBased ? "holds" : "reps";
  const categoryColor = CATEGORY_COLORS[meta.category] ?? "text-[#B0B0B0]";

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.35 }}
      whileHover={{ y: -4 }}
      className="relative rounded-xl border border-[#2A2A2A] bg-[#1A1A1A] p-5 transition-shadow hover:shadow-[0_0_24px_-10px_#00D084]"
    >
      <div className="flex items-start justify-between mb-3">
        <div>
          <p className={`text-xs font-medium uppercase tracking-wide ${categoryColor}`}>
            {meta.category}
          </p>
          <p className="mt-0.5 text-sm font-semibold text-[#F5F5F5]">{meta.label}</p>
        </div>
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#00D084]/10">
          <Medal className="h-4 w-4 text-[#00D084]" />
        </div>
      </div>

      <div className="space-y-2">
        <div className="flex items-baseline gap-1">
          <span className="text-2xl font-bold text-[#F5F5F5]">{maxReps}</span>
          <span className="text-xs text-[#B0B0B0]">{repLabel}</span>
        </div>
        {bestFormScore !== null && (
          <div className="flex items-center gap-1.5">
            <Star className="h-3 w-3 text-amber-400" />
            <span className="text-xs text-[#B0B0B0]">
              Best form: <span className="text-amber-400 font-medium">{bestFormScore}%</span>
            </span>
          </div>
        )}
      </div>

      {/* Accent glow bar */}
      <div className="mt-4 h-0.5 w-full rounded-full bg-gradient-to-r from-[#00D084]/40 via-[#00D084]/20 to-transparent" />
    </motion.div>
  );
}

interface Props {
  data?: ProgressData;
  isLoading: boolean;
}

export default function PersonalRecords({ data, isLoading }: Props) {
  const prs = data?.personalRecords ?? {};
  const prEntries = Object.entries(prs);
  const bestCalories = data?.bestCalories ?? null;
  const bestFormScore = data?.bestFormScore ?? null;

  const hasData = prEntries.length > 0;

  return (
    <motion.section
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5 }}
      className="rounded-2xl border border-[#2A2A2A] bg-[#1E1E1E] p-6"
      aria-label="Personal records"
    >
      <div className="flex items-center gap-2 mb-6">
        <Medal className="h-5 w-5 text-[#00D084]" />
        <h2 className="text-lg font-semibold text-[#F5F5F5]">Personal Records</h2>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-32 w-full rounded-xl" />
          ))}
        </div>
      ) : !hasData ? (
        <div className="py-12 text-center">
          <Medal className="h-10 w-10 text-[#2A2A2A] mx-auto mb-3" />
          <p className="text-sm text-[#B0B0B0]">No personal records yet.</p>
          <p className="text-xs text-[#B0B0B0]/70 mt-1">
            Complete an AI workout to set your first PR.
          </p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {prEntries.map(([exerciseId, pr], i) => (
              <PRCard
                key={exerciseId}
                exerciseId={exerciseId}
                maxReps={pr.maxReps}
                bestFormScore={pr.bestFormScore}
                delay={i * 0.06}
              />
            ))}
          </div>

          {/* Global records row */}
          {(bestCalories || bestFormScore) && (
            <div className="mt-6 pt-6 border-t border-[#2A2A2A] grid grid-cols-2 gap-4">
              {bestCalories && (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: prEntries.length * 0.06 }}
                  className="rounded-xl border border-[#2A2A2A] bg-[#1A1A1A] p-4"
                >
                  <div className="flex items-center gap-2 mb-2">
                    <TrendingUp className="h-4 w-4 text-orange-400" />
                    <p className="text-xs text-[#B0B0B0] uppercase tracking-wide">Best Session</p>
                  </div>
                  <p className="text-2xl font-bold text-[#F5F5F5]">
                    {bestCalories.toLocaleString()}
                    <span className="ml-1 text-sm font-normal text-[#B0B0B0]">kcal</span>
                  </p>
                  <p className="text-xs text-orange-400/80 mt-0.5">Highest calories burned</p>
                </motion.div>
              )}
              {bestFormScore && (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: prEntries.length * 0.06 + 0.06 }}
                  className="rounded-xl border border-[#2A2A2A] bg-[#1A1A1A] p-4"
                >
                  <div className="flex items-center gap-2 mb-2">
                    <Star className="h-4 w-4 text-amber-400" />
                    <p className="text-xs text-[#B0B0B0] uppercase tracking-wide">Best Form</p>
                  </div>
                  <p className="text-2xl font-bold text-[#F5F5F5]">
                    {bestFormScore}
                    <span className="ml-1 text-sm font-normal text-[#B0B0B0]">%</span>
                  </p>
                  <p className="text-xs text-amber-400/80 mt-0.5">Highest AI form score</p>
                </motion.div>
              )}
            </div>
          )}
        </>
      )}
    </motion.section>
  );
}
