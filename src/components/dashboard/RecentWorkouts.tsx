import { motion } from "framer-motion";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

const rows = [
  { name: "Upper Body Power", duration: "45 min", calories: "420 kcal", score: "92%", date: "Jun 1" },
  { name: "HIIT Cardio Blast", duration: "30 min", calories: "380 kcal", score: "88%", date: "May 31" },
  { name: "Leg Day Crusher", duration: "55 min", calories: "510 kcal", score: "95%", date: "May 30" },
  { name: "Core Strength", duration: "25 min", calories: "290 kcal", score: "90%", date: "May 29" },
];

export default function RecentWorkouts() {
  return (
    <motion.section
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5 }}
      className="rounded-2xl border border-[#2A2A2A] bg-[#1E1E1E] p-6"
      aria-label="Recent workouts"
    >
      <h2 className="text-lg font-semibold text-[#F5F5F5] mb-4">Recent Workouts</h2>
      <div className="overflow-hidden rounded-xl border border-[#2A2A2A]">
        <Table>
          <TableHeader>
            <TableRow className="border-[#2A2A2A] hover:bg-transparent">
              <TableHead className="text-[#B0B0B0]">Workout</TableHead>
              <TableHead className="text-[#B0B0B0]">Duration</TableHead>
              <TableHead className="text-[#B0B0B0]">Calories</TableHead>
              <TableHead className="text-[#B0B0B0]">AI Score</TableHead>
              <TableHead className="text-[#B0B0B0] text-right">Date</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((r) => (
              <TableRow key={r.name} className="border-[#2A2A2A] hover:bg-[#00D084]/5">
                <TableCell className="font-medium text-[#F5F5F5]">{r.name}</TableCell>
                <TableCell className="text-[#B0B0B0]">{r.duration}</TableCell>
                <TableCell className="text-[#B0B0B0]">{r.calories}</TableCell>
                <TableCell>
                  <span className="inline-flex items-center rounded-md bg-[#00D084]/10 px-2 py-0.5 text-xs font-semibold text-[#00D084]">
                    {r.score}
                  </span>
                </TableCell>
                <TableCell className="text-right text-[#B0B0B0]">{r.date}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </motion.section>
  );
}