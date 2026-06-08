import { motion } from "framer-motion";
import { AreaChart, Area, ResponsiveContainer, XAxis, Tooltip } from "recharts";

const data = [
  { d: "Mon", v: 420 },
  { d: "Tue", v: 580 },
  { d: "Wed", v: 510 },
  { d: "Thu", v: 640 },
  { d: "Fri", v: 590 },
  { d: "Sat", v: 720 },
  { d: "Sun", v: 430 },
];

const stats: [string, string][] = [
  ["Total Workouts", "148"],
  ["Avg Session", "42 min"],
  ["Best Streak", "21 days"],
  ["AI Score", "96%"],
];

const bottom: [string, string][] = [
  ["This Week", "3,890 kcal"],
  ["Monthly Goal", "78%"],
  ["Personal Best", "620 kcal"],
];

export default function DashboardPreview() {
  return (
    <section id="dashboard" className="py-24 px-4 sm:px-6 lg:px-8 bg-[#111111]">
      <div className="max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, ease: "easeOut" }}
          className="text-center max-w-2xl mx-auto mb-14"
        >
          <h2 className="text-4xl md:text-5xl font-bold text-[#F5F5F5] tracking-tight">
            Powerful Analytics at a Glance
          </h2>
          <p className="mt-5 text-lg text-[#B0B0B0]">
            Everything you need to understand your fitness journey, beautifully visualized.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          className="rounded-3xl border border-[#2A2A2A] bg-[#0D0D0D] p-4 md:p-6 shadow-[0_0_80px_rgba(0,208,132,0.1)]"
        >
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 md:gap-6">
            <div className="bg-[#1E1E1E] rounded-2xl p-6 border border-[#2A2A2A]">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 rounded-full bg-[#00D084] text-[#0D0D0D] font-bold flex items-center justify-center">
                  AJ
                </div>
                <div>
                  <div className="text-[#F5F5F5] font-semibold">Alex Johnson</div>
                  <span className="inline-block mt-1 text-xs px-2 py-0.5 rounded-full bg-[#00D084]/15 text-[#00D084] border border-[#00D084]/30">
                    Pro Member
                  </span>
                </div>
              </div>
              <div className="space-y-1">
                {stats.map(([label, value]) => (
                  <div
                    key={label}
                    className="flex items-center justify-between py-3 border-b border-[#2A2A2A] last:border-0"
                  >
                    <span className="text-sm text-[#B0B0B0]">{label}</span>
                    <span className="text-sm font-semibold text-[#F5F5F5]">{value}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-2 space-y-4 md:space-y-6">
              <div className="bg-[#1E1E1E] rounded-2xl p-5 md:p-6 border border-[#2A2A2A]">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-sm md:text-base font-semibold text-[#F5F5F5]">
                    Weekly Calories Burned
                  </h3>
                  <span className="text-xs text-[#00D084]">This Week</span>
                </div>
                <div className="h-56">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={data}>
                      <defs>
                        <linearGradient id="cal" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#00D084" stopOpacity={0.5} />
                          <stop offset="100%" stopColor="#00D084" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <XAxis
                        dataKey="d"
                        axisLine={false}
                        tickLine={false}
                        tick={{ fill: "#B0B0B0", fontSize: 12 }}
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
                      <Area
                        type="monotone"
                        dataKey="v"
                        stroke="#00D084"
                        strokeWidth={2.5}
                        fill="url(#cal)"
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {bottom.map(([label, value]) => (
                  <div key={label} className="bg-[#1E1E1E] rounded-2xl p-4 border border-[#2A2A2A]">
                    <div className="text-xs text-[#B0B0B0]">{label}</div>
                    <div className="text-lg font-bold text-[#F5F5F5] mt-1">{value}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
