import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Link } from "@tanstack/react-router";
import { Play, Sparkles, TrendingUp } from "lucide-react";
import type { FitnessGoal } from "@/lib/supabase/types";

const actions: Array<{
  label: string;
  icon: typeof Play;
  primary: boolean;
  to: "/workouts" | "/ai-workout" | "/progress";
  search?: { exercise: undefined };
}> = [
  { label: "Start Workout", icon: Play, primary: true, to: "/workouts" },
  {
    label: "AI Coach",
    icon: Sparkles,
    primary: true,
    to: "/ai-workout",
    search: { exercise: undefined },
  },
  { label: "View Progress", icon: TrendingUp, primary: false, to: "/progress" },
];

const GOAL_HINT: Record<FitnessGoal, string> = {
  fat_loss: "Maximizing calorie burn for your Fat Loss goal",
  muscle_gain: "Strength-focused sessions for your Muscle Gain goal",
  endurance: "Duration-optimized for your Endurance goal",
  general_fitness: "Balanced training for your General Fitness goal",
};

interface Props {
  fitnessGoal?: FitnessGoal | null;
}

export default function QuickActions({ fitnessGoal }: Props) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5 }}
      aria-label="Quick actions"
    >
      <div className="flex items-end justify-between mb-4">
        <h2 className="text-lg font-semibold text-[#F5F5F5]">Quick Actions</h2>
        {fitnessGoal && (
          <p className="text-xs text-[#B0B0B0] hidden sm:block">{GOAL_HINT[fitnessGoal]}</p>
        )}
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {actions.map((a) => {
          const Icon = a.icon;
          return (
            <Button
              key={a.label}
              asChild
              className={
                a.primary
                  ? "h-12 bg-[#00D084] text-[#0D0D0D] hover:bg-[#00D084]/90 font-semibold shadow-[0_0_24px_-8px_#00D084]"
                  : "h-12 bg-transparent border border-[#2A2A2A] text-[#F5F5F5] hover:bg-[#00D084]/10 hover:border-[#00D084]/40 hover:text-[#00D084]"
              }
            >
              <Link to={a.to} search={a.search as never}>
                <Icon className="h-4 w-4" />
                {a.label}
              </Link>
            </Button>
          );
        })}
      </div>
    </motion.section>
  );
}
