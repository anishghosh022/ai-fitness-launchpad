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
import type { DashboardStats } from "@/lib/api/user.functions";

function Skeleton({ className }: { className?: string }) {
  return <div className={`animate-pulse rounded-md bg-[#2A2A2A] ${className ?? ""}`} />;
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
        <span className="text-xs text-[#B0B0B0]">Last 7 days</span>
      </div>

      {isLoading ? (
        <Skeleton className="h-[320px] w-full" />
      ) : !hasData ? (
        <div className="h-[320px] flex flex-col items-center justify-center text-center">
          <p className="text-[#B0B0B0] text-sm">No workout data yet.</p>
          <p className="text-[#B0B0B0] text-xs mt-1">Complete workouts to see your weekly chart.</p>
        </div>
      ) : (
        <div className="h-[320px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={data} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
              <defs>
                <linearGradient id="calGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#00D084" stopOpacity={0.4} />
                  <stop offset="100%" stopColor="#00D084" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid stroke="#2A2A2A" strokeDasharray="3 3" vertical={false} />
              <XAxis
                dataKey="day"
                stroke="#B0B0B0"
                tickLine={false}
                axisLine={false}
                fontSize={12}
              />
              <YAxis
                yAxisId="left"
                stroke="#B0B0B0"
                tickLine={false}
                axisLine={false}
                fontSize={12}
              />
              <YAxis
                yAxisId="right"
                orientation="right"
                stroke="#B0B0B0"
                tickLine={false}
                axisLine={false}
                fontSize={12}
              />
              <Tooltip
                contentStyle={{
                  background: "#0D0D0D",
                  border: "1px solid #2A2A2A",
                  borderRadius: 12,
                  color: "#00D084",
                }}
                labelStyle={{ color: "#F5F5F5" }}
              />
              <Legend wrapperStyle={{ color: "#B0B0B0", fontSize: 12 }} />
              <Area
                yAxisId="left"
                type="monotone"
                dataKey="calories"
                name="Calories"
                stroke="#00D084"
                strokeWidth={2}
                fill="url(#calGradient)"
              />
              <Line
                yAxisId="right"
                type="monotone"
                dataKey="duration"
                name="Duration (min)"
                stroke="#00D084"
                strokeWidth={2}
                dot={{ r: 4, fill: "#00D084" }}
                activeDot={{ r: 6 }}
                strokeDasharray="4 4"
              />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      )}
    </motion.section>
  );
}
