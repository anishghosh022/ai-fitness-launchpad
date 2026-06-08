import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import Sidebar from "@/components/dashboard/Sidebar";
import TopNavbar from "@/components/dashboard/TopNavbar";
import StatsCards from "@/components/dashboard/StatsCards";
import ProgressChart from "@/components/dashboard/ProgressChart";
import RecentWorkouts from "@/components/dashboard/RecentWorkouts";
import AIInsights from "@/components/dashboard/AIInsights";
import GoalsProgress from "@/components/dashboard/GoalsProgress";
import QuickActions from "@/components/dashboard/QuickActions";
import AIRecommendedRoutine from "@/components/dashboard/AIRecommendedRoutine";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { useAuth } from "@/lib/auth/AuthProvider";
import { getDashboardStats } from "@/lib/api/user.functions";
import { getRecentSessions } from "@/lib/api/workouts.functions";
import { getFitnessProfile } from "@/lib/api/fitness-profile.functions";

export const Route = createFileRoute("/dashboard")({
  head: () => ({
    meta: [
      { title: "Dashboard — FORMAI" },
      {
        name: "description",
        content: "Your personal AI-powered fitness dashboard with insights, progress, and goals.",
      },
    ],
  }),
  component: DashboardPage,
});

function DashboardPage() {
  return (
    <ProtectedRoute>
      <DashboardContent />
    </ProtectedRoute>
  );
}

function DashboardContent() {
  const { session } = useAuth();
  const token = session?.access_token ?? "";

  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ["dashboard-stats"],
    queryFn: () => getDashboardStats({ data: { accessToken: token } }),
    enabled: !!token,
    staleTime: 60_000,
  });

  const { data: sessions, isLoading: sessionsLoading } = useQuery({
    queryKey: ["recent-sessions"],
    queryFn: () => getRecentSessions({ data: { accessToken: token, limit: 20 } }),
    enabled: !!token,
    staleTime: 60_000,
  });

  // Fitness profile — served from TQ cache if already loaded (zero extra network request)
  const { data: fitnessProfile } = useQuery({
    queryKey: ["fitness-profile"],
    queryFn: () => getFitnessProfile({ data: { accessToken: token } }),
    enabled: !!token,
    staleTime: Infinity,
  });

  return (
    <div className="min-h-screen bg-[#0D0D0D] text-[#F5F5F5] antialiased">
      <Sidebar activeLabel="Dashboard" />
      <div className="md:pl-[280px]">
        <TopNavbar />
        <main className="px-4 md:px-8 py-6 md:py-8 space-y-8 max-w-[1600px] mx-auto">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold tracking-tight">Dashboard</h1>
            <p className="mt-1 text-sm text-[#B0B0B0]">Your fitness performance at a glance</p>
          </div>

          <StatsCards stats={stats} isLoading={statsLoading} />

          <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
            <div className="xl:col-span-2">
              <ProgressChart chartData={stats?.chartData} isLoading={statsLoading} />
            </div>
            <GoalsProgress stats={stats} isLoading={statsLoading} />
          </div>

          <QuickActions fitnessGoal={fitnessProfile?.fitness_goal ?? null} />

          <AIRecommendedRoutine
            stats={stats}
            sessions={sessions}
            fitnessProfile={fitnessProfile ?? null}
            isLoading={statsLoading || sessionsLoading}
          />

          <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
            <div className="xl:col-span-2">
              <RecentWorkouts sessions={sessions?.slice(0, 5)} isLoading={sessionsLoading} />
            </div>
            <AIInsights
              stats={stats}
              isLoading={statsLoading}
              fitnessProfile={fitnessProfile ?? null}
            />
          </div>
        </main>
      </div>
    </div>
  );
}
