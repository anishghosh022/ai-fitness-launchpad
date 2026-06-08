import { motion } from "framer-motion";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { WorkoutSession } from "@/lib/supabase/types";
import { formatMinutes } from "@/lib/pose/metrics";
import { formatWorkoutDate } from "@/lib/utils";
import { Dumbbell } from "lucide-react";

function Skeleton({ className }: { className?: string }) {
  return <div className={`animate-pulse rounded-md bg-[#2A2A2A] ${className ?? ""}`} />;
}

interface Props {
  sessions?: WorkoutSession[];
  isLoading: boolean;
}

export default function RecentWorkouts({ sessions, isLoading }: Props) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5 }}
      className="rounded-2xl border border-[#2A2A2A] bg-[#1E1E1E] p-6"
      aria-label="Recent workouts"
    >
      <h2 className="text-lg font-semibold text-[#F5F5F5] mb-4">Recent Workouts</h2>

      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-10 w-full" />
          ))}
        </div>
      ) : !sessions || sessions.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-10 text-center">
          <Dumbbell className="h-10 w-10 text-[#2A2A2A] mb-3" />
          <p className="text-[#B0B0B0] text-sm">No completed workouts yet.</p>
          <p className="text-[#B0B0B0] text-xs mt-1">
            Finish a session in the AI Workout page to see it here.
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border border-[#2A2A2A]">
          <Table>
            <TableHeader>
              <TableRow className="border-[#2A2A2A] hover:bg-transparent">
                <TableHead className="text-[#B0B0B0]">Workout</TableHead>
                <TableHead className="text-[#B0B0B0]">Duration</TableHead>
                <TableHead className="text-[#B0B0B0]">Calories</TableHead>
                <TableHead className="text-[#B0B0B0]">AI Score</TableHead>
                <TableHead className="text-[#B0B0B0] text-right">Date</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {sessions.map((r) => (
                <TableRow key={r.id} className="border-[#2A2A2A] hover:bg-[#00D084]/5">
                  <TableCell className="font-medium text-[#F5F5F5]">{r.workout_title}</TableCell>
                  <TableCell className="text-[#B0B0B0]">
                    {formatMinutes(r.duration_minutes)}
                  </TableCell>
                  <TableCell className="text-[#B0B0B0]">
                    {r.calories_burned ? `${r.calories_burned} kcal` : "—"}
                  </TableCell>
                  <TableCell>
                    {r.ai_form_score !== null ? (
                      <span className="inline-flex items-center rounded-md bg-[#00D084]/10 px-2 py-0.5 text-xs font-semibold text-[#00D084]">
                        {r.ai_form_score}%
                      </span>
                    ) : (
                      <span className="text-[#B0B0B0] text-xs">—</span>
                    )}
                  </TableCell>
                  <TableCell className="text-right text-[#B0B0B0]">
                    {formatWorkoutDate(r.completed_at, true)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </motion.section>
  );
}
