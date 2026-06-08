import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useMemo } from "react";
import Sidebar from "@/components/dashboard/Sidebar";
import TopNavbar from "@/components/dashboard/TopNavbar";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { useAuth } from "@/lib/auth/AuthProvider";
import { getProgressData } from "@/lib/api/progress.functions";
import { getDashboardStats } from "@/lib/api/user.functions";
import { getFitnessProfile } from "@/lib/api/fitness-profile.functions";
import StreakSection from "@/components/progress/StreakSection";
import PersonalRecords from "@/components/progress/PersonalRecords";
import WeeklyGoals from "@/components/progress/WeeklyGoals";
import AnalyticsOverview from "@/components/progress/AnalyticsOverview";
import ImprovementInsights from "@/components/progress/ImprovementInsights";
import ConsistencyScore from "@/components/progress/ConsistencyScore";
import { getPersonalizedWeeklyGoals } from "@/lib/progress/goals";
import { calcConsistencyScore } from "@/lib/progress/consistency";
import { Flame, Dumbbell, Sparkles } from "lucide-react";

export const Route = createFileRoute("/progress")({
  head: () => ({
    meta: [
      { title: "Progress & Analytics — FORMAI" },
      {
        name: "description",
        content:
          "Your unified fitness hub — streaks, personal records, analytics, weekly goals, and AI improvement insights.",
      },
    ],
  }),
  component: ProgressPage,
});

function ProgressPage() {
  return (
    <ProtectedRoute>
      <ProgressContent />
    </ProtectedRoute>
  );
}

function HeroChip({
  icon: Icon,
  iconColor,
  value,
  label,
}: {
  icon: React.ElementType;
  iconColor: string;
  value: string | number;
  label: string;
}) {
  return (
    <div className="flex items-center gap-2 rounded-full border border-[#2A2A2A] bg-[#1A1A1A] px-3.5 py-1.5">
      <Icon className={`h-3.5 w-3.5 ${iconColor}`} />
      <span className="text-sm font-semibold text-[#F5F5F5]">{value}</span>
      <span className="text-xs text-[#B0B0B0]">{label}</span>
    </div>
  );
}

function ProgressContent() {
  const { session } = useAuth();
  const token = session?.access_token ?? "";

  // ── Data fetching ──────────────────────────────────────────────────────
  const { data: progressData, isLoading: progressLoading } = useQuery({
    queryKey: ["progress-data"],
    queryFn: () => getProgressData({ data: { accessToken: token } }),
    enabled: !!token,
    staleTime: 5 * 60_000,
  });

  // Dashboard stats for weekly numbers — served from TQ cache if already loaded
  const { data: dashStats, isLoading: statsLoading } = useQuery({
    queryKey: ["dashboard-stats"],
    queryFn: () => getDashboardStats({ data: { accessToken: token } }),
    enabled: !!token,
    staleTime: 60_000,
  });

  // Fitness profile — served from TQ cache, zero extra request if previously loaded
  const { data: fitnessProfile } = useQuery({
    queryKey: ["fitness-profile"],
    queryFn: () => getFitnessProfile({ data: { accessToken: token } }),
    enabled: !!token,
    staleTime: Infinity,
  });

  const isLoading = progressLoading || statsLoading;

  // ── Memoized pure computations (no Supabase, just math) ───────────────
  const weeklyGoals = useMemo(
    () => getPersonalizedWeeklyGoals(fitnessProfile?.fitness_level, fitnessProfile?.fitness_goal),
    [fitnessProfile?.fitness_level, fitnessProfile?.fitness_goal],
  );

  const consistencyResult = useMemo(() => {
    if (!progressData || !dashStats) return undefined;
    return calcConsistencyScore(
      dashStats.weeklyWorkouts,
      weeklyGoals.workouts,
      progressData.currentStreak,
      progressData.longestStreak,
      progressData.totalWorkouts,
    );
  }, [progressData, dashStats, weeklyGoals.workouts]);

  const consistencyBreakdown = useMemo(() => {
    if (!progressData || !dashStats) return undefined;
    return {
      freqPct: Math.min(
        Math.round((dashStats.weeklyWorkouts / Math.max(weeklyGoals.workouts, 1)) * 100),
        100,
      ),
      streakPct:
        progressData.longestStreak > 0
          ? Math.min(
              Math.round((progressData.currentStreak / progressData.longestStreak) * 100),
              100,
            )
          : 0,
      volumePct: Math.min(Math.round((progressData.totalWorkouts / 30) * 100), 100),
      weeklyWorkouts: dashStats.weeklyWorkouts,
      weeklyGoal: weeklyGoals.workouts,
      currentStreak: progressData.currentStreak,
      longestStreak: progressData.longestStreak,
      totalWorkouts: progressData.totalWorkouts,
    };
  }, [progressData, dashStats, weeklyGoals.workouts]);

  return (
    <div className="min-h-screen bg-[#0D0D0D] text-[#F5F5F5] antialiased">
      <Sidebar activeLabel="Progress" />
      <div className="md:pl-[280px]">
        <TopNavbar />
        <main className="px-4 md:px-8 py-6 md:py-8 space-y-8 max-w-[1600px] mx-auto">

          {/* ── Hero header ────────────────────────────────────────────── */}
          <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
            <div>
              <h1 className="text-2xl md:text-3xl font-bold tracking-tight">
                Progress & Analytics
              </h1>
              <p className="mt-1 text-sm text-[#B0B0B0]">
                Streaks, personal records, weekly goals, and AI-powered insights
              </p>
            </div>
            {/* Quick-stat chips — only shown once data loaded */}
            {!isLoading && progressData && dashStats && (
              <div className="flex flex-wrap gap-2">
                <HeroChip
                  icon={Flame}
                  iconColor="text-[#00D084]"
                  value={progressData.currentStreak}
                  label={progressData.currentStreak === 1 ? "day streak" : "day streak"}
                />
                <HeroChip
                  icon={Dumbbell}
                  iconColor="text-purple-400"
                  value={progressData.totalWorkouts}
                  label="total workouts"
                />
                {progressData.avgFormScore !== null && (
                  <HeroChip
                    icon={Sparkles}
                    iconColor="text-amber-400"
                    value={`${progressData.avgFormScore}%`}
                    label="avg form"
                  />
                )}
              </div>
            )}
          </div>

          {/* ── Row 1: Streak (2/3) + Consistency (1/3) ──────────────── */}
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
            <div className="xl:col-span-2">
              <StreakSection data={progressData} isLoading={progressLoading} />
            </div>
            <ConsistencyScore
              result={consistencyResult}
              isLoading={isLoading}
              breakdown={consistencyBreakdown}
            />
          </div>

          {/* ── Row 2: Weekly Goals (full width) ──────────────────────── */}
          <WeeklyGoals weeklyGoals={weeklyGoals} stats={dashStats} isLoading={isLoading} />

          {/* ── Row 3: Analytics Overview ─────────────────────────────── */}
          <AnalyticsOverview data={progressData} isLoading={progressLoading} />

          {/* ── Row 4: Personal Records ───────────────────────────────── */}
          <PersonalRecords data={progressData} isLoading={progressLoading} />

          {/* ── Row 5: AI Improvement Insights ───────────────────────── */}
          <ImprovementInsights data={progressData} isLoading={progressLoading} />
        </main>
      </div>
    </div>
  );
}
