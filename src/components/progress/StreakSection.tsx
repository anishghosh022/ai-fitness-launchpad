import { motion } from "framer-motion";
import { Flame, Trophy, Calendar } from "lucide-react";
import type { ProgressData } from "@/lib/api/progress.functions";
import { formatWorkoutDate } from "@/lib/utils";

function Skeleton({ className }: { className?: string }) {
  return <div className={`animate-pulse rounded-md bg-[#2A2A2A] ${className ?? ""}`} />;
}

function formatRelativeDate(isoDate: string | null): string {
  if (!isoDate) return "No workouts yet";
  return formatWorkoutDate(isoDate);
}

interface Props {
  data?: ProgressData;
  isLoading: boolean;
}

export default function StreakSection({ data, isLoading }: Props) {
  const currentStreak = data?.currentStreak ?? 0;
  const longestStreak = data?.longestStreak ?? 0;
  const lastWorkoutDate = data?.lastWorkoutDate ?? null;
  const calendar = data?.streakCalendar ?? [];

  return (
    <motion.section
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5 }}
      className="rounded-2xl border border-[#2A2A2A] bg-[#1E1E1E] p-6"
      aria-label="Workout streak"
    >
      <div className="flex items-center gap-2 mb-6">
        <Flame className="h-5 w-5 text-[#00D084]" />
        <h2 className="text-lg font-semibold text-[#F5F5F5]">Workout Streak</h2>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        {/* Current streak */}
        <motion.div
          whileHover={{ y: -4 }}
          className="rounded-xl border border-[#2A2A2A] bg-[#1A1A1A] p-5 text-center"
        >
          {isLoading ? (
            <>
              <Skeleton className="h-12 w-16 mx-auto mb-2" />
              <Skeleton className="h-4 w-24 mx-auto" />
            </>
          ) : (
            <>
              <motion.p
                className="text-5xl font-bold text-[#00D084]"
                initial={{ scale: 0.5, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ type: "spring", stiffness: 200, damping: 12 }}
              >
                {currentStreak}
              </motion.p>
              <p className="mt-1 text-sm font-medium text-[#B0B0B0]">Current Streak</p>
              <p className="mt-0.5 text-xs text-[#00D084]/70">
                {currentStreak === 1
                  ? "Day"
                  : currentStreak === 0
                    ? "Start today!"
                    : "Days in a row"}
              </p>
            </>
          )}
        </motion.div>

        {/* Longest streak */}
        <motion.div
          whileHover={{ y: -4 }}
          className="rounded-xl border border-[#2A2A2A] bg-[#1A1A1A] p-5 text-center"
        >
          {isLoading ? (
            <>
              <Skeleton className="h-12 w-16 mx-auto mb-2" />
              <Skeleton className="h-4 w-24 mx-auto" />
            </>
          ) : (
            <>
              <div className="flex items-center justify-center gap-2">
                <Trophy className="h-5 w-5 text-amber-400" />
                <p className="text-5xl font-bold text-[#F5F5F5]">{longestStreak}</p>
              </div>
              <p className="mt-1 text-sm font-medium text-[#B0B0B0]">Longest Streak</p>
              <p className="mt-0.5 text-xs text-amber-400/70">Personal best</p>
            </>
          )}
        </motion.div>

        {/* Last workout */}
        <motion.div
          whileHover={{ y: -4 }}
          className="rounded-xl border border-[#2A2A2A] bg-[#1A1A1A] p-5 text-center"
        >
          {isLoading ? (
            <>
              <Skeleton className="h-8 w-24 mx-auto mb-2" />
              <Skeleton className="h-4 w-28 mx-auto" />
            </>
          ) : (
            <>
              <div className="flex items-center justify-center gap-2 mb-1">
                <Calendar className="h-5 w-5 text-[#B0B0B0]" />
              </div>
              <p className="text-xl font-bold text-[#F5F5F5]">
                {formatRelativeDate(lastWorkoutDate)}
              </p>
              <p className="mt-1 text-sm font-medium text-[#B0B0B0]">Last Workout</p>
              {currentStreak >= 7 && <p className="mt-0.5 text-xs text-[#00D084]">Elite streak!</p>}
            </>
          )}
        </motion.div>
      </div>

      {/* 30-day activity calendar */}
      <div>
        <p className="text-xs font-medium text-[#B0B0B0] uppercase tracking-wider mb-3">
          Last 30 Days
        </p>
        {isLoading ? (
          <div className="flex flex-wrap gap-1.5">
            {Array.from({ length: 30 }).map((_, i) => (
              <Skeleton key={i} className="h-6 w-6 rounded-sm" />
            ))}
          </div>
        ) : (
          <div className="flex flex-wrap gap-1.5">
            {calendar.map((day, i) => (
              <motion.div
                key={day.date}
                initial={{ opacity: 0, scale: 0.5 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: i * 0.012, duration: 0.2 }}
                title={day.date}
                className={`h-6 w-6 rounded-sm transition-colors ${
                  day.active ? "bg-[#00D084] shadow-[0_0_8px_-2px_#00D084]" : "bg-[#2A2A2A]"
                }`}
              />
            ))}
          </div>
        )}
        <div className="mt-2 flex items-center gap-3 text-xs text-[#B0B0B0]">
          <span className="flex items-center gap-1.5">
            <span className="inline-block h-3 w-3 rounded-sm bg-[#00D084]" /> Active
          </span>
          <span className="flex items-center gap-1.5">
            <span className="inline-block h-3 w-3 rounded-sm bg-[#2A2A2A]" /> Rest
          </span>
        </div>
      </div>
    </motion.section>
  );
}
