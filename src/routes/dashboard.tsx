import { createFileRoute } from "@tanstack/react-router";
import Sidebar from "@/components/dashboard/Sidebar";
import TopNavbar from "@/components/dashboard/TopNavbar";
import StatsCards from "@/components/dashboard/StatsCards";
import ProgressChart from "@/components/dashboard/ProgressChart";
import RecentWorkouts from "@/components/dashboard/RecentWorkouts";
import AIInsights from "@/components/dashboard/AIInsights";
import GoalsProgress from "@/components/dashboard/GoalsProgress";
import QuickActions from "@/components/dashboard/QuickActions";

export const Route = createFileRoute("/dashboard")({
  head: () => ({
    meta: [
      { title: "Dashboard — FORMAI" },
      { name: "description", content: "Your personal AI-powered fitness dashboard with insights, progress, and goals." },
    ],
  }),
  component: DashboardPage,
});

function DashboardPage() {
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
          <StatsCards />
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
            <div className="xl:col-span-2"><ProgressChart /></div>
            <GoalsProgress />
          </div>
          <QuickActions />
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
            <div className="xl:col-span-2"><RecentWorkouts /></div>
            <AIInsights />
          </div>
        </main>
      </div>
    </div>
  );
}