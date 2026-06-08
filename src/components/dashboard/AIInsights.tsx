import { motion } from "framer-motion";
import { Sparkles, Activity, Brain, Trophy, Flame, Heart, Dumbbell, Wind, Zap } from "lucide-react";
import type { DashboardStats } from "@/lib/api/user.functions";
import type { FitnessProfile } from "@/lib/supabase/types";
import type { LucideIcon } from "lucide-react";

interface Insight {
  icon: LucideIcon;
  title: string;
  body: string;
}

// Goal-specific lead insight shown when the user has a fitness profile
function getGoalInsight(goal: FitnessProfile["fitness_goal"]): Insight {
  const map: Record<FitnessProfile["fitness_goal"], Insight> = {
    fat_loss: {
      icon: Flame,
      title: "Fat Loss Focus",
      body: "Prioritize high-movement sessions — Jumping Jacks and HIIT workouts maximize calorie burn per minute. Consistency beats intensity.",
    },
    muscle_gain: {
      icon: Dumbbell,
      title: "Muscle Gain Focus",
      body: "Compound movements with strict form build the most muscle. Focus on squats, lunges, and push-ups — add reps progressively each week.",
    },
    endurance: {
      icon: Wind,
      title: "Endurance Focus",
      body: "Duration and consistency matter most for endurance. Aim for longer sessions at a steady pace — keep your heart rate elevated throughout.",
    },
    general_fitness: {
      icon: Zap,
      title: "Balanced Training",
      body: "Mix strength and cardio sessions across the week. Variety in exercise selection builds well-rounded fitness and prevents adaptation plateaus.",
    },
  };
  return map[goal];
}

function generateInsights(
  stats: DashboardStats | undefined,
  fitnessProfile?: FitnessProfile | null,
): Insight[] {
  const insights: Insight[] = [];

  // Prepend goal-specific insight when profile is available
  if (fitnessProfile) {
    insights.push(getGoalInsight(fitnessProfile.fitness_goal));
  }

  if (!stats || stats.totalWorkouts === 0) {
    insights.push(
      {
        icon: Sparkles,
        title: "Welcome to FORMAI",
        body: "Complete your first AI workout to start receiving personalized insights.",
      },
      {
        icon: Brain,
        title: "Build Your Habit",
        body: "Aim for 3 workouts per week in your first month to establish a strong routine.",
      },
      {
        icon: Activity,
        title: "Start Smart",
        body: "Use the AI Workout feature to get real-time form feedback from your very first rep.",
      },
      {
        icon: Trophy,
        title: "Set a Goal",
        body: "Track your weekly workouts, calories, and active minutes in Your Goals section.",
      },
    );
    return insights.slice(0, 4);
  }

  // Form score insight
  if (stats.avgFormScore !== null) {
    if (stats.avgFormScore >= 85) {
      insights.push({
        icon: Sparkles,
        title: "Excellent Form",
        body: `Your recent form score averages ${stats.avgFormScore}%. Elite technique — keep executing with precision.`,
      });
    } else if (stats.avgFormScore >= 70) {
      insights.push({
        icon: Activity,
        title: "Form Improving",
        body: `Form score at ${stats.avgFormScore}%. Slow down slightly and focus on full range of motion for better results.`,
      });
    } else {
      insights.push({
        icon: Activity,
        title: "Focus on Form",
        body: `Form score at ${stats.avgFormScore}%. Reduce intensity and prioritize technique — quality reps build real strength.`,
      });
    }
  }

  // Streak insight
  if (stats.currentStreak >= 14) {
    insights.push({
      icon: Trophy,
      title: `${stats.currentStreak}-Day Streak!`,
      body: "Exceptional consistency. You're in the top tier of FORMAI athletes — incredible dedication.",
    });
  } else if (stats.currentStreak >= 7) {
    insights.push({
      icon: Trophy,
      title: `${stats.currentStreak}-Day Streak`,
      body: "Outstanding week. You're building elite habits — consistency compounds over time.",
    });
  } else if (stats.currentStreak >= 3) {
    insights.push({
      icon: Flame,
      title: `${stats.currentStreak}-Day Streak`,
      body: "Strong momentum. Keep showing up — the hardest part is already behind you.",
    });
  } else if (stats.weeklyWorkouts === 0) {
    insights.push({
      icon: Brain,
      title: "Time to Move",
      body: "No workouts this week yet. Even a 15-minute session resets momentum and boosts energy.",
    });
  }

  // Weekly volume insight
  if (stats.weeklyCalories > 0) {
    insights.push({
      icon: Flame,
      title: "This Week",
      body: `Burned ${stats.weeklyCalories.toLocaleString()} kcal across ${stats.weeklyWorkouts} workout${stats.weeklyWorkouts !== 1 ? "s" : ""}. ${stats.weeklyWorkouts >= 4 ? "Outstanding training volume!" : "Keep the momentum going."}`,
    });
  }

  // Recovery or recommendation
  if (stats.weeklyWorkouts >= 5) {
    insights.push({
      icon: Heart,
      title: "Recovery Check",
      body: "High training frequency this week. Prioritize 7-9 hours of sleep and consider adding a mobility session tomorrow.",
    });
  } else if (stats.totalWorkouts >= 20) {
    insights.push({
      icon: Brain,
      title: "Personalized Tip",
      body: `You've completed ${stats.totalWorkouts} total workouts. Add ${Math.max(0, 5 - stats.weeklyWorkouts)} more session${5 - stats.weeklyWorkouts !== 1 ? "s" : ""} this week to hit your goal.`,
    });
  } else {
    insights.push({
      icon: Brain,
      title: "Progressive Overload",
      body: "Gradually increase reps or difficulty each week. Small consistent improvements lead to major gains over 90 days.",
    });
  }

  return insights.slice(0, 4);
}

function Skeleton({ className }: { className?: string }) {
  return <div className={`animate-pulse rounded-md bg-[#2A2A2A] ${className ?? ""}`} />;
}

interface Props {
  stats?: DashboardStats;
  isLoading: boolean;
  fitnessProfile?: FitnessProfile | null;
}

export default function AIInsights({ stats, isLoading, fitnessProfile }: Props) {
  const insights = generateInsights(stats, fitnessProfile);

  return (
    <section aria-label="AI insights">
      <h2 className="text-lg font-semibold text-[#F5F5F5] mb-4">AI Insights</h2>
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-28 w-full rounded-2xl" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {insights.map((ins, idx) => {
            const Icon = ins.icon;
            return (
              <motion.div
                key={ins.title}
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.08, duration: 0.4 }}
                className="relative rounded-2xl bg-[#1E1E1E] p-5 overflow-hidden"
              >
                <div className="absolute inset-0 rounded-2xl p-px bg-gradient-to-br from-[#00D084]/40 via-[#00D084]/5 to-transparent">
                  <div className="h-full w-full rounded-2xl bg-[#1E1E1E]" />
                </div>
                <div className="relative">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#00D084]/10">
                      <Icon className="h-4 w-4 text-[#00D084]" />
                    </div>
                    <span className="text-[10px] font-bold tracking-wider rounded-md bg-[#00D084]/15 text-[#00D084] px-2 py-0.5">
                      {idx === 0 && fitnessProfile ? "GOAL" : "AI"}
                    </span>
                  </div>
                  <h3 className="text-sm font-semibold text-[#F5F5F5]">{ins.title}</h3>
                  <p className="mt-1 text-sm text-[#B0B0B0] leading-relaxed">{ins.body}</p>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}
    </section>
  );
}
