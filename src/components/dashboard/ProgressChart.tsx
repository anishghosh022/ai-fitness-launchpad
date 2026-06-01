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

const data = [
  { day: "Mon", calories: 2400, duration: 45 },
  { day: "Tue", calories: 1800, duration: 30 },
  { day: "Wed", calories: 3200, duration: 60 },
  { day: "Thu", calories: 2800, duration: 50 },
  { day: "Fri", calories: 3600, duration: 75 },
  { day: "Sat", calories: 3100, duration: 65 },
  { day: "Sun", calories: 2200, duration: 40 },
];

export default function ProgressChart() {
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
            <XAxis dataKey="day" stroke="#B0B0B0" tickLine={false} axisLine={false} fontSize={12} />
            <YAxis yAxisId="left" stroke="#B0B0B0" tickLine={false} axisLine={false} fontSize={12} domain={[0, 4000]} />
            <YAxis yAxisId="right" orientation="right" stroke="#B0B0B0" tickLine={false} axisLine={false} fontSize={12} domain={[0, 120]} />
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
    </motion.section>
  );
}