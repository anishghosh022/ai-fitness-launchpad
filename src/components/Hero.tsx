import { motion } from "framer-motion";
import { Play, Activity, Flame, Trophy, Sparkles } from "lucide-react";
import { LineChart, Line, ResponsiveContainer, XAxis, Tooltip } from "recharts";

const chartData = [
  { d: "Mon", v: 40 },
  { d: "Tue", v: 55 },
  { d: "Wed", v: 48 },
  { d: "Thu", v: 70 },
  { d: "Fri", v: 65 },
  { d: "Sat", v: 85 },
  { d: "Sun", v: 92 },
];

const metrics = [
  { icon: Activity, label: "Workouts This Week", value: "5" },
  { icon: Flame, label: "Calories Burned", value: "3,240" },
  { icon: Trophy, label: "Current Streak", value: "12 days" },
  { icon: Sparkles, label: "AI Form Score", value: "94%" },
];

export default function Hero() {
  return (
    <section
      id="hero"
      className="relative pt-32 pb-20 md:pt-40 md:pb-28 px-4 sm:px-6 lg:px-8 overflow-hidden"
    >
      {/* Animated blobs */}
      <motion.div
        aria-hidden
        animate={{ x: [0, 40, 0], y: [0, -30, 0] }}
        transition={{ duration: 18, repeat: Infinity, ease: "easeInOut" }}
        className="absolute -top-32 -left-32 w-[500px] h-[500px] rounded-full bg-[#00D084] opacity-10 blur-3xl pointer-events-none"
      />
      <motion.div
        aria-hidden
        animate={{ x: [0, -50, 0], y: [0, 40, 0] }}
        transition={{ duration: 22, repeat: Infinity, ease: "easeInOut" }}
        className="absolute top-40 -right-32 w-[600px] h-[600px] rounded-full bg-[#00D084] opacity-10 blur-3xl pointer-events-none"
      />

      <div className="relative max-w-6xl mx-auto text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-[#00D084]/30 bg-[#00D084]/10 text-[#00D084] text-xs font-medium mb-8"
        >
          <span className="w-1.5 h-1.5 rounded-full bg-[#00D084] animate-pulse" />
          AI-Powered • Real-Time • Personalized
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="text-5xl sm:text-6xl md:text-7xl font-bold text-[#F5F5F5] tracking-tight leading-[1.05]"
        >
          Your AI-Powered
          <br />
          <span className="bg-gradient-to-r from-[#00D084] to-[#00ffa3] bg-clip-text text-transparent">
            Fitness Trainer
          </span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="mt-6 text-lg md:text-xl text-[#B0B0B0] max-w-2xl mx-auto leading-relaxed"
        >
          FORMAI uses computer vision and machine learning to count your reps, correct your form,
          and build personalized workout plans — in real time.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4"
        >
          {/* <button className="px-8 py-4 rounded-full bg-[#00D084] text-[#0D0D0D] font-semibold text-base hover:bg-[#00D084]/90 transition-all hover:shadow-[0_0_30px_rgba(0,208,132,0.5)] hover:-translate-y-0.5">
            Get Started Free
          </button> */}

          <a href="/dashboard">
            <button className="px-8 py-4 rounded-full bg-[#00D084] text-[#0D0D0D] font-semibold text-base hover:bg-[#00D084]/90 transition-all hover:shadow-[0_0_30px_rgba(0,208,132,0.5)] hover:-translate-y-0.5">
              Get Started Free
            </button>
          </a>
          <button className="px-8 py-4 rounded-full border border-[#2A2A2A] text-[#F5F5F5] font-semibold text-base hover:border-[#00D084]/60 hover:text-[#00D084] transition-all inline-flex items-center gap-2">
            <Play size={16} className="fill-current" /> Try AI Coach
          </button>

          {/* <a href="/dashboard">
    <button className="px-8 py-4 rounded-full border border-[#2A2A2A] text-[#F5F5F5] font-semibold text-base hover:border-[#00D084]/60 hover:text-[#00D084] transition-all inline-flex items-center gap-2">
      <Play size={16} className="fill-current" /> Try AI Coach
    </button>
  </a> */}
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.4 }}
          className="mt-10 flex flex-wrap items-center justify-center gap-x-8 gap-y-3 text-sm text-[#B0B0B0]"
        >
          <span>
            <strong className="text-[#F5F5F5]">15M+</strong> Downloads
          </span>
          <span className="hidden sm:inline h-4 w-px bg-[#2A2A2A]" />
          <span>
            <strong className="text-[#F5F5F5]">120M+</strong> Workouts Logged
          </span>
          <span className="hidden sm:inline h-4 w-px bg-[#2A2A2A]" />
          <span>
            <strong className="text-[#F5F5F5]">4.8★</strong> App Rating
          </span>
        </motion.div>

        {/* App preview */}
        <motion.div
          initial={{ opacity: 0, y: 60 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.5 }}
          className="mt-16 md:mt-20"
        >
          <div className="rounded-2xl border border-[#2A2A2A] bg-[#111111] shadow-[0_0_80px_rgba(0,208,132,0.12)] overflow-hidden">
            {/* Browser chrome */}
            <div className="flex items-center gap-2 px-4 py-3 border-b border-[#2A2A2A] bg-[#0D0D0D]">
              <span className="w-3 h-3 rounded-full bg-[#2A2A2A]" />
              <span className="w-3 h-3 rounded-full bg-[#2A2A2A]" />
              <span className="w-3 h-3 rounded-full bg-[#2A2A2A]" />
              <div className="ml-4 flex-1 max-w-md mx-auto h-6 rounded-md bg-[#1A1A1A] border border-[#2A2A2A] flex items-center justify-center text-xs text-[#B0B0B0]">
                app.formai.com/dashboard
              </div>
            </div>

            {/* Dashboard */}
            <div className="p-4 md:p-6 space-y-4 md:space-y-6">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
                {metrics.map((m) => (
                  <div
                    key={m.label}
                    className="bg-[#1E1E1E] rounded-2xl p-4 border border-[#2A2A2A] text-left"
                  >
                    <m.icon size={16} className="text-[#00D084]" />
                    <div className="mt-3 text-xl md:text-2xl font-bold text-[#F5F5F5]">
                      {m.value}
                    </div>
                    <div className="text-xs text-[#B0B0B0] mt-1">{m.label}</div>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                <div className="lg:col-span-2 bg-[#1E1E1E] rounded-2xl p-5 border border-[#2A2A2A] text-left">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-sm font-semibold text-[#F5F5F5]">Weekly Progress</h3>
                    <span className="text-xs text-[#00D084]">+18%</span>
                  </div>
                  <div className="h-40">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={chartData}>
                        <XAxis
                          dataKey="d"
                          axisLine={false}
                          tickLine={false}
                          tick={{ fill: "#B0B0B0", fontSize: 11 }}
                        />
                        <Tooltip
                          contentStyle={{
                            background: "#0D0D0D",
                            border: "1px solid #2A2A2A",
                            borderRadius: 8,
                            fontSize: 12,
                          }}
                          labelStyle={{ color: "#F5F5F5" }}
                        />
                        <Line
                          type="monotone"
                          dataKey="v"
                          stroke="#00D084"
                          strokeWidth={2.5}
                          dot={{ fill: "#00D084", r: 3 }}
                          activeDot={{ r: 5 }}
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className="bg-[#1E1E1E] rounded-2xl p-5 border border-[#2A2A2A] flex flex-col items-center justify-center text-center">
                  <div className="relative w-32 h-32">
                    <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90">
                      <circle cx="50" cy="50" r="42" fill="none" stroke="#2A2A2A" strokeWidth="8" />
                      <circle
                        cx="50"
                        cy="50"
                        r="42"
                        fill="none"
                        stroke="#00D084"
                        strokeWidth="8"
                        strokeLinecap="round"
                        strokeDasharray={`${0.72 * 2 * Math.PI * 42} ${2 * Math.PI * 42}`}
                      />
                    </svg>
                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                      <span className="text-2xl font-bold text-[#F5F5F5]">72</span>
                      <span className="text-xs text-[#B0B0B0]">reps</span>
                    </div>
                  </div>
                  <div className="mt-3 text-xs text-[#B0B0B0]">Rep counter</div>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
