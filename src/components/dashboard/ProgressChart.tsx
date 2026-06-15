import { motion } from "framer-motion";
import {
  ResponsiveContainer,
  ComposedChart,
  Area,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts";
import { Dumbbell } from "lucide-react";
import type { DashboardStats } from "@/lib/api/user.functions";

function Skeleton({ className }: { className?: string }) {
  return <div className={`animate-pulse rounded-md bg-[#2A2A2A] ${className ?? ""}`} />;
}

function formatDuration(minutes: number): string {
  if (minutes < 60) return `${Math.round(minutes)} min`;
  const h = Math.floor(minutes / 60);
  const m = Math.round(minutes % 60);
  return m > 0 ? `${h}h ${m}m` : `${h}h`;
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{ name: string; value: number; color: string }>;
  label?: string;
}

function CustomTooltip({ active, payload, label }: CustomTooltipProps) {
  if (!active || !payload || payload.length === 0) return null;
  return (
    <div className="rounded-xl border border-[#2A2A2A] bg-[#0D0D0D]/95 backdrop-blur-sm px-4 py-3 shadow-xl min-w-[160px]">
      <p className="text-xs font-semibold text-[#F5F5F5] mb-2.5 pb-2 border-b border-[#2A2A2A]">
        {label}
      </p>
      {payload.map((entry) => (
        <div
          key={entry.name}
          className="flex items-center justify-between gap-4 text-xs mb-1.5 last:mb-0"
        >
          <span className="text-[#B0B0B0]">{entry.name}</span>
          <span className="font-semibold" style={{ color: entry.color }}>
            {entry.name === "Calories" ? `${entry.value} kcal` : formatDuration(entry.value)}
          </span>
        </div>
      ))}
    </div>
  );
}

interface Props {
  chartData?: DashboardStats["chartData"];
  isLoading: boolean;
}

export default function ProgressChart({ chartData, isLoading }: Props) {
  const data = chartData ?? [];
  const hasData = data.some((d) => d.calories > 0 || d.duration > 0);

  return (
    <motion.section
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5 }}
      className="rounded-2xl border border-[#2A2A2A] bg-[#1E1E1E] p-6"
      aria-label="Weekly progress chart"
    >
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-lg font-semibold text-[#F5F5F5]">Weekly Progress</h2>
        <span className="text-xs text-[#B0B0B0] bg-[#141414] border border-[#2A2A2A] px-3 py-1 rounded-full">
          Last 7 days
        </span>
      </div>

      {isLoading ? (
        <Skeleton className="h-[320px] w-full" />
      ) : !hasData ? (
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.4 }}
          className="h-[320px] flex flex-col items-center justify-center text-center gap-4"
        >
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#00D084]/10 ring-1 ring-[#00D084]/20">
            <Dumbbell className="h-6 w-6 text-[#00D084]" />
          </div>
          <div>
            <p className="text-[#F5F5F5] font-semibold text-sm">No workouts logged yet</p>
            <p className="text-[#B0B0B0] text-xs mt-1 max-w-[220px]">
              Complete your first workout to see your weekly progress chart here.
            </p>
          </div>
          <span
            className="text-xs text-[#00D084] border border-[#00D084]/30 bg-[#00D084]/8 px-3 py-1.5 rounded-full font-medium"
            style={{ background: "rgba(0,208,132,0.06)" }}
          >
            Start a workout →
          </span>
        </motion.div>
      ) : (
        <motion.div
          className="h-[320px] w-full"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6 }}
        >
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={data} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
              <defs>
                <linearGradient id="calGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#00D084" stopOpacity={0.35} />
                  <stop offset="80%" stopColor="#00D084" stopOpacity={0.04} />
                  <stop offset="100%" stopColor="#00D084" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="durationGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#A855F7" stopOpacity={0.15} />
                  <stop offset="100%" stopColor="#A855F7" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid
                stroke="#1E1E1E"
                strokeDasharray="2 4"
                vertical={false}
                strokeOpacity={0.8}
              />
              <XAxis
                dataKey="day"
                stroke="#2A2A2A"
                tick={{ fill: "#B0B0B0", fontSize: 11 }}
                tickLine={false}
                axisLine={{ stroke: "#2A2A2A" }}
              />
              <YAxis
                yAxisId="left"
                stroke="#2A2A2A"
                tick={{ fill: "#B0B0B0", fontSize: 11 }}
                tickLine={false}
                axisLine={false}
                tickFormatter={(v) => (v >= 1000 ? `${(v / 1000).toFixed(1)}k` : String(v))}
              />
              <YAxis
                yAxisId="right"
                orientation="right"
                stroke="#2A2A2A"
                tick={{ fill: "#B0B0B0", fontSize: 11 }}
                tickLine={false}
                axisLine={false}
                tickFormatter={(v) => (v >= 60 ? `${Math.floor(v / 60)}h` : `${v}m`)}
              />
              <Tooltip content={<CustomTooltip />} cursor={{ stroke: "#2A2A2A", strokeWidth: 1 }} />
              <Legend
                wrapperStyle={{ fontSize: 12, paddingTop: 12 }}
                formatter={(value) => <span style={{ color: "#B0B0B0" }}>{value}</span>}
              />
              <Area
                yAxisId="left"
                type="monotoneX"
                dataKey="calories"
                name="Calories"
                stroke="#00D084"
                strokeWidth={2.5}
                fill="url(#calGradient)"
                dot={false}
                activeDot={{ r: 5, fill: "#00D084", strokeWidth: 2, stroke: "#0D0D0D" }}
                animationDuration={1200}
                animationEasing="ease-out"
              />
              <Line
                yAxisId="right"
                type="monotoneX"
                dataKey="duration"
                name="Workout Time"
                stroke="#A855F7"
                strokeWidth={2.5}
                dot={false}
                activeDot={{ r: 5, fill: "#A855F7", strokeWidth: 2, stroke: "#0D0D0D" }}
                strokeDasharray="0"
                animationDuration={1400}
                animationEasing="ease-out"
              />
            </ComposedChart>
          </ResponsiveContainer>
        </motion.div>
      )}
    </motion.section>
  );
}
