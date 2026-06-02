import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  Dumbbell, Flame, Activity, Heart, Wind, Sparkles, Zap, Play, Pause, RotateCcw,
  Clock, TrendingUp, Target, Award, ChevronRight, Brain, Eye, CheckCircle2,
} from "lucide-react";
import Sidebar from "@/components/dashboard/Sidebar";
import TopNavbar from "@/components/dashboard/TopNavbar";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";

export const Route = createFileRoute("/workouts")({
  head: () => ({
    meta: [
      { title: "Workouts — FORMAI" },
      { name: "description", content: "AI-powered workouts with real-time form analysis and personalized training programs." },
    ],
  }),
  component: WorkoutsPage,
});

const categories = [
  { name: "Strength", icon: Dumbbell, count: 24, gradient: "from-[#00D084]/20 to-emerald-500/5" },
  { name: "HIIT", icon: Flame, count: 18, gradient: "from-orange-500/20 to-[#00D084]/5" },
  { name: "Core", icon: Activity, count: 15, gradient: "from-[#00D084]/20 to-cyan-500/5" },
  { name: "Full Body", icon: Zap, count: 21, gradient: "from-yellow-500/15 to-[#00D084]/5" },
  { name: "Mobility", icon: Wind, count: 12, gradient: "from-blue-500/15 to-[#00D084]/5" },
  { name: "Recovery", icon: Heart, count: 9, gradient: "from-pink-500/15 to-[#00D084]/5" },
  { name: "Beginner", icon: Sparkles, count: 16, gradient: "from-[#00D084]/20 to-purple-500/5" },
];

const workouts = [
  { title: "Push Day Elite", category: "Strength", duration: "45 min", calories: 380, difficulty: "Advanced", progress: 65, aiPick: true },
  { title: "Full Body Burn", category: "Full Body", duration: "30 min", calories: 290, difficulty: "Intermediate", progress: 40, aiPick: true },
  { title: "Squat Master Pro", category: "Strength", duration: "35 min", calories: 310, difficulty: "Intermediate", progress: 80, aiPick: false },
  { title: "Core Crusher", category: "Core", duration: "20 min", calories: 180, difficulty: "Intermediate", progress: 25, aiPick: true },
  { title: "HIIT Extreme", category: "HIIT", duration: "25 min", calories: 340, difficulty: "Advanced", progress: 0, aiPick: false },
  { title: "Strength Builder", category: "Strength", duration: "50 min", calories: 420, difficulty: "Advanced", progress: 50, aiPick: false },
  { title: "Athletic Conditioning", category: "Full Body", duration: "40 min", calories: 360, difficulty: "Advanced", progress: 15, aiPick: true },
  { title: "Recovery Flow", category: "Recovery", duration: "20 min", calories: 90, difficulty: "Beginner", progress: 100, aiPick: false },
  { title: "Plank Power", category: "Core", duration: "15 min", calories: 120, difficulty: "Beginner", progress: 0, aiPick: false },
  { title: "Jumping Jack Blast", category: "HIIT", duration: "18 min", calories: 220, difficulty: "Beginner", progress: 30, aiPick: false },
  { title: "Lunge Architect", category: "Strength", duration: "32 min", calories: 280, difficulty: "Intermediate", progress: 0, aiPick: true },
  { title: "Mountain Climber Rush", category: "HIIT", duration: "22 min", calories: 260, difficulty: "Intermediate", progress: 0, aiPick: false },
];

const aiInsights = [
  { icon: Eye, title: "Squat depth improved", text: "AI detected improved squat depth by 12% this week.", color: "text-[#00D084]" },
  { icon: CheckCircle2, title: "Push-up form on point", text: "Push-up posture improved significantly — keep going.", color: "text-emerald-400" },
  { icon: Heart, title: "Recovery score high", text: "Your recovery supports high intensity training today.", color: "text-pink-400" },
  { icon: Brain, title: "Smart suggestion", text: "AI recommends lower body training to balance volume.", color: "text-cyan-400" },
];

const recentWorkouts = [
  { name: "Push Day Elite", duration: "44 min", calories: 372, completion: 100, aiScore: 92, date: "Today" },
  { name: "Core Crusher", duration: "19 min", calories: 174, completion: 100, aiScore: 88, date: "Yesterday" },
  { name: "HIIT Extreme", duration: "23 min", calories: 318, completion: 92, aiScore: 81, date: "2 days ago" },
  { name: "Recovery Flow", duration: "20 min", calories: 88, completion: 100, aiScore: 95, date: "3 days ago" },
];

const diffColor: Record<string, string> = {
  Beginner: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
  Intermediate: "bg-yellow-500/10 text-yellow-400 border-yellow-500/20",
  Advanced: "bg-red-500/10 text-red-400 border-red-500/20",
};

function Hero() {
  return (
    <motion.section
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
      className="relative overflow-hidden rounded-3xl border border-[#2A2A2A] bg-gradient-to-br from-[#1A1A1A] via-[#1E1E1E] to-[#0D0D0D] p-6 md:p-10"
    >
      <div className="absolute -top-24 -right-24 h-64 w-64 rounded-full bg-[#00D084]/20 blur-3xl" />
      <div className="absolute -bottom-24 -left-24 h-64 w-64 rounded-full bg-emerald-500/10 blur-3xl" />
      <div className="relative max-w-2xl">
        <Badge className="bg-[#00D084]/10 text-[#00D084] border border-[#00D084]/30 hover:bg-[#00D084]/15">
          <Sparkles className="h-3 w-3 mr-1" /> AI Recommended For You
        </Badge>
        <h1 className="mt-4 text-3xl md:text-5xl font-bold tracking-tight text-[#F5F5F5]">
          Train Smarter with <span className="text-[#00D084]">AI-Powered</span> Workouts
        </h1>
        <p className="mt-3 text-[#B0B0B0] md:text-lg max-w-xl">
          Personalized training programs optimized for your goals, recovery, and performance.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Button className="h-12 px-6 bg-[#00D084] text-[#0D0D0D] hover:bg-[#00D084]/90 font-semibold shadow-[0_0_32px_-8px_#00D084]">
            <Play className="h-4 w-4" /> Start Today
          </Button>
          <Button variant="outline" className="h-12 px-6 bg-transparent border-[#2A2A2A] text-[#F5F5F5] hover:bg-[#00D084]/10 hover:text-[#00D084] hover:border-[#00D084]/40">
            Browse Programs
          </Button>
        </div>
      </div>
    </motion.section>
  );
}

function Categories() {
  return (
    <section aria-label="Workout categories">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold text-[#F5F5F5]">Categories</h2>
        <button className="text-sm text-[#B0B0B0] hover:text-[#00D084] flex items-center gap-1">
          View all <ChevronRight className="h-4 w-4" />
        </button>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-7 gap-3">
        {categories.map((c, i) => {
          const Icon = c.icon;
          return (
            <motion.button
              key={c.name}
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.35, delay: i * 0.04 }}
              whileHover={{ y: -4 }}
              className={`group relative overflow-hidden rounded-2xl border border-[#2A2A2A] bg-gradient-to-br ${c.gradient} bg-[#1A1A1A] p-4 text-left transition-all hover:border-[#00D084]/40 hover:shadow-[0_0_28px_-12px_#00D084]`}
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#00D084]/10 ring-1 ring-[#00D084]/30">
                <Icon className="h-5 w-5 text-[#00D084]" />
              </div>
              <p className="mt-3 text-sm font-semibold text-[#F5F5F5]">{c.name}</p>
              <p className="text-xs text-[#B0B0B0]">{c.count} workouts</p>
            </motion.button>
          );
        })}
      </div>
    </section>
  );
}

function WorkoutCard({ w, i }: { w: (typeof workouts)[number]; i: number }) {
  return (
    <motion.article
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.4, delay: (i % 6) * 0.05 }}
      whileHover={{ y: -4 }}
      className="group relative overflow-hidden rounded-2xl border border-[#2A2A2A] bg-[#1A1A1A] transition-all hover:border-[#00D084]/40 hover:shadow-[0_12px_40px_-12px_rgba(0,208,132,0.35)]"
    >
      <div className="relative h-40 bg-gradient-to-br from-[#1E1E1E] via-[#1A1A1A] to-[#0D0D0D] overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_30%,rgba(0,208,132,0.18),transparent_60%)]" />
        <div className="absolute inset-0 flex items-center justify-center">
          <Dumbbell className="h-14 w-14 text-[#00D084]/30 group-hover:text-[#00D084]/60 transition" />
        </div>
        {w.aiPick && (
          <Badge className="absolute top-3 left-3 bg-[#0D0D0D]/80 backdrop-blur border border-[#00D084]/40 text-[#00D084]">
            <Sparkles className="h-3 w-3 mr-1" /> AI Pick
          </Badge>
        )}
        <Badge className={`absolute top-3 right-3 border ${diffColor[w.difficulty]}`}>
          {w.difficulty}
        </Badge>
      </div>
      <div className="p-4 space-y-3">
        <div>
          <p className="text-xs text-[#00D084] font-medium">{w.category}</p>
          <h3 className="mt-1 text-base font-semibold text-[#F5F5F5]">{w.title}</h3>
        </div>
        <div className="flex items-center gap-4 text-xs text-[#B0B0B0]">
          <span className="flex items-center gap-1"><Clock className="h-3.5 w-3.5" /> {w.duration}</span>
          <span className="flex items-center gap-1"><Flame className="h-3.5 w-3.5" /> {w.calories} cal</span>
        </div>
        {w.progress > 0 && (
          <div>
            <div className="flex justify-between text-xs text-[#B0B0B0] mb-1">
              <span>Progress</span>
              <span className="text-[#00D084]">{w.progress}%</span>
            </div>
            <Progress value={w.progress} className="h-1.5 bg-[#2A2A2A] [&>div]:bg-[#00D084]" />
          </div>
        )}
        <Button className="w-full h-10 bg-[#00D084]/10 text-[#00D084] border border-[#00D084]/30 hover:bg-[#00D084] hover:text-[#0D0D0D] transition">
          <Play className="h-4 w-4" /> Start Workout
        </Button>
      </div>
    </motion.article>
  );
}

function FeaturedWorkouts() {
  return (
    <section aria-label="Featured workouts">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-lg font-semibold text-[#F5F5F5]">Featured Workouts</h2>
          <p className="text-sm text-[#B0B0B0]">MediaPipe-ready exercises with real-time form analysis</p>
        </div>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
        {workouts.map((w, i) => <WorkoutCard key={w.title} w={w} i={i} />)}
      </div>
    </section>
  );
}

function AIPanel() {
  return (
    <section aria-label="AI insights" className="relative overflow-hidden rounded-3xl border border-[#00D084]/20 bg-gradient-to-br from-[#1A1A1A] to-[#0D0D0D] p-6 h-full">
      <div className="absolute -top-20 -right-20 h-48 w-48 rounded-full bg-[#00D084]/15 blur-3xl" />
      <div className="relative">
        <div className="flex items-center gap-2 mb-5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#00D084]/10 ring-1 ring-[#00D084]/30">
            <Brain className="h-5 w-5 text-[#00D084]" />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-[#F5F5F5]">AI Recommendations</h2>
            <p className="text-xs text-[#B0B0B0]">Real-time insights from your training data</p>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {aiInsights.map((s, i) => {
            const Icon = s.icon;
            return (
              <motion.div
                key={s.title}
                initial={{ opacity: 0, x: -10 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: i * 0.06 }}
                className="rounded-2xl border border-[#2A2A2A] bg-[#1E1E1E]/60 backdrop-blur p-4 hover:border-[#00D084]/40 transition"
              >
                <div className="flex items-start gap-3">
                  <Icon className={`h-5 w-5 mt-0.5 ${s.color}`} />
                  <div>
                    <p className="text-sm font-semibold text-[#F5F5F5]">{s.title}</p>
                    <p className="text-xs text-[#B0B0B0] mt-0.5">{s.text}</p>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function Ring({ value, label, sub }: { value: number; label: string; sub: string }) {
  const r = 38;
  const c = 2 * Math.PI * r;
  const offset = c - (value / 100) * c;
  return (
    <div className="flex flex-col items-center">
      <div className="relative h-24 w-24">
        <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90">
          <circle cx="50" cy="50" r={r} stroke="#2A2A2A" strokeWidth="8" fill="none" />
          <motion.circle
            cx="50" cy="50" r={r} stroke="#00D084" strokeWidth="8" fill="none" strokeLinecap="round"
            strokeDasharray={c}
            initial={{ strokeDashoffset: c }}
            whileInView={{ strokeDashoffset: offset }}
            viewport={{ once: true }}
            transition={{ duration: 1.2, ease: "easeOut" }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-lg font-bold text-[#F5F5F5]">{value}%</span>
        </div>
      </div>
      <p className="mt-2 text-sm font-medium text-[#F5F5F5]">{label}</p>
      <p className="text-xs text-[#B0B0B0]">{sub}</p>
    </div>
  );
}

function ProgressSection() {
  const stats = [
    { icon: Award, label: "Weekly Streak", value: "6 days", v: 86 },
    { icon: Flame, label: "Calories", value: "2,840", v: 71 },
    { icon: Clock, label: "Active Minutes", value: "184", v: 62 },
    { icon: Target, label: "Goal Progress", value: "78%", v: 78 },
  ];
  return (
    <section aria-label="Weekly progress" className="rounded-3xl border border-[#2A2A2A] bg-[#1A1A1A] p-6">
      <div className="flex items-center justify-between mb-5">
        <h2 className="text-lg font-semibold text-[#F5F5F5]">This Week</h2>
        <Badge className="bg-[#00D084]/10 text-[#00D084] border border-[#00D084]/30">
          <TrendingUp className="h-3 w-3 mr-1" /> On track
        </Badge>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="grid grid-cols-2 gap-3">
          {stats.map((s) => {
            const Icon = s.icon;
            return (
              <div key={s.label} className="rounded-2xl border border-[#2A2A2A] bg-[#1E1E1E] p-4">
                <div className="flex items-center gap-2 text-[#B0B0B0]">
                  <Icon className="h-4 w-4 text-[#00D084]" />
                  <span className="text-xs">{s.label}</span>
                </div>
                <p className="mt-2 text-xl font-bold text-[#F5F5F5]">{s.value}</p>
                <Progress value={s.v} className="mt-2 h-1.5 bg-[#2A2A2A] [&>div]:bg-[#00D084]" />
              </div>
            );
          })}
        </div>
        <div className="flex items-center justify-around rounded-2xl border border-[#2A2A2A] bg-[#1E1E1E] p-4">
          <Ring value={78} label="Goal" sub="Weekly" />
          <Ring value={86} label="Streak" sub="6 / 7" />
          <Ring value={92} label="AI Score" sub="Elite" />
        </div>
      </div>
    </section>
  );
}

function TimerWidget() {
  const total = 45 * 60;
  const [running, setRunning] = useState(false);
  const [seconds, setSeconds] = useState(total - 12 * 60);

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => setSeconds((s) => (s > 0 ? s - 1 : 0)), 1000);
    return () => clearInterval(id);
  }, [running]);

  const mm = String(Math.floor(seconds / 60)).padStart(2, "0");
  const ss = String(seconds % 60).padStart(2, "0");
  const pct = (seconds / total) * 100;
  const r = 70;
  const c = 2 * Math.PI * r;
  const offset = c - (pct / 100) * c;

  return (
    <section aria-label="Workout timer" className="relative overflow-hidden rounded-3xl border border-[#2A2A2A] bg-gradient-to-br from-[#1A1A1A] to-[#0D0D0D] p-6 h-full">
      <div className="absolute -bottom-20 -right-20 h-48 w-48 rounded-full bg-[#00D084]/15 blur-3xl" />
      <div className="relative">
        <div className="flex items-center justify-between mb-5">
          <div>
            <h2 className="text-lg font-semibold text-[#F5F5F5]">Live Session</h2>
            <p className="text-xs text-[#B0B0B0]">Push Day Elite · Phase 2 of 4</p>
          </div>
          <Badge className="bg-[#00D084]/10 text-[#00D084] border border-[#00D084]/30">
            {running ? "● Active" : "Paused"}
          </Badge>
        </div>
        <div className="flex flex-col items-center">
          <div className="relative h-44 w-44">
            <svg viewBox="0 0 160 160" className="h-full w-full -rotate-90">
              <circle cx="80" cy="80" r={r} stroke="#2A2A2A" strokeWidth="10" fill="none" />
              <circle
                cx="80" cy="80" r={r} stroke="#00D084" strokeWidth="10" fill="none" strokeLinecap="round"
                strokeDasharray={c} strokeDashoffset={offset}
                style={{ transition: "stroke-dashoffset 1s linear", filter: "drop-shadow(0 0 8px #00D084)" }}
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-3xl font-bold text-[#F5F5F5] tabular-nums">{mm}:{ss}</span>
              <span className="text-xs text-[#B0B0B0] mt-1">remaining</span>
            </div>
          </div>
          <div className="mt-6 flex items-center gap-3">
            <Button
              onClick={() => setSeconds(total)}
              variant="outline"
              size="icon"
              aria-label="Reset timer"
              className="h-11 w-11 rounded-full bg-transparent border-[#2A2A2A] text-[#B0B0B0] hover:bg-white/5 hover:text-[#F5F5F5]"
            >
              <RotateCcw className="h-4 w-4" />
            </Button>
            <Button
              onClick={() => setRunning((p) => !p)}
              aria-label={running ? "Pause timer" : "Start timer"}
              className="h-14 w-14 rounded-full bg-[#00D084] text-[#0D0D0D] hover:bg-[#00D084]/90 shadow-[0_0_28px_-4px_#00D084]"
            >
              {running ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5" />}
            </Button>
            <div className="h-11 w-11" />
          </div>
        </div>
      </div>
    </section>
  );
}

function QuickActions() {
  const items = [
    { label: "Start Workout", icon: Play, primary: true },
    { label: "Resume Session", icon: RotateCcw, primary: false },
    { label: "AI Coach", icon: Sparkles, primary: true },
    { label: "Recovery Mode", icon: Heart, primary: false },
    { label: "Generate AI Plan", icon: Brain, primary: false },
  ];
  return (
    <section aria-label="Quick actions">
      <h2 className="text-lg font-semibold text-[#F5F5F5] mb-4">Quick Actions</h2>
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
        {items.map((a) => {
          const Icon = a.icon;
          return (
            <Button
              key={a.label}
              className={
                a.primary
                  ? "h-12 bg-[#00D084] text-[#0D0D0D] hover:bg-[#00D084]/90 font-semibold shadow-[0_0_24px_-8px_#00D084]"
                  : "h-12 bg-transparent border border-[#2A2A2A] text-[#F5F5F5] hover:bg-[#00D084]/10 hover:border-[#00D084]/40 hover:text-[#00D084]"
              }
            >
              <Icon className="h-4 w-4" /> {a.label}
            </Button>
          );
        })}
      </div>
    </section>
  );
}

function RecentTable() {
  return (
    <section aria-label="Recent workouts" className="rounded-3xl border border-[#2A2A2A] bg-[#1A1A1A] p-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold text-[#F5F5F5]">Recent Workouts</h2>
        <Link to="/dashboard" className="text-sm text-[#00D084] hover:underline flex items-center gap-1">
          Dashboard <ChevronRight className="h-4 w-4" />
        </Link>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-xs text-[#B0B0B0] border-b border-[#2A2A2A]">
              <th className="py-3 px-2 font-medium">Workout</th>
              <th className="py-3 px-2 font-medium">Duration</th>
              <th className="py-3 px-2 font-medium">Calories</th>
              <th className="py-3 px-2 font-medium hidden md:table-cell">Completion</th>
              <th className="py-3 px-2 font-medium">AI Score</th>
              <th className="py-3 px-2 font-medium hidden sm:table-cell">Date</th>
            </tr>
          </thead>
          <tbody>
            {recentWorkouts.map((r) => (
              <tr key={r.name + r.date} className="border-b border-[#2A2A2A]/50 hover:bg-white/5 transition">
                <td className="py-3 px-2 font-medium text-[#F5F5F5]">{r.name}</td>
                <td className="py-3 px-2 text-[#B0B0B0]">{r.duration}</td>
                <td className="py-3 px-2 text-[#B0B0B0]">{r.calories}</td>
                <td className="py-3 px-2 hidden md:table-cell">
                  <div className="flex items-center gap-2">
                    <Progress value={r.completion} className="h-1.5 w-20 bg-[#2A2A2A] [&>div]:bg-[#00D084]" />
                    <span className="text-xs text-[#B0B0B0]">{r.completion}%</span>
                  </div>
                </td>
                <td className="py-3 px-2">
                  <span className="inline-flex items-center gap-1 text-[#00D084] font-semibold">
                    <Sparkles className="h-3 w-3" /> {r.aiScore}
                  </span>
                </td>
                <td className="py-3 px-2 text-[#B0B0B0] hidden sm:table-cell">{r.date}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

function WorkoutsPage() {
  return (
    <div className="min-h-screen bg-[#0D0D0D] text-[#F5F5F5] antialiased">
      <Sidebar activeLabel="Workouts" />
      <div className="md:pl-[280px]">
        <TopNavbar />
        <main className="px-4 md:px-8 py-6 md:py-8 space-y-8 max-w-[1600px] mx-auto">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold tracking-tight">Workouts</h1>
            <p className="mt-1 text-sm text-[#B0B0B0]">AI-personalized programs ready for real-time form analysis</p>
          </div>
          <Hero />
          <Categories />
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 items-stretch">
            <div className="xl:col-span-2"><AIPanel /></div>
            <TimerWidget />
          </div>
          <FeaturedWorkouts />
          <ProgressSection />
          <QuickActions />
          <RecentTable />
        </main>
      </div>
    </div>
  );
}
