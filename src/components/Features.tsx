import { motion } from "framer-motion";
import { Camera, Repeat, LineChart, Wand2, TrendingUp, Cpu } from "lucide-react";

const features = [
  {
    icon: Camera,
    title: "Real-Time Posture Correction",
    desc: "Computer vision detects body alignment and flags issues before injury occurs.",
  },
  {
    icon: Repeat,
    title: "AI Rep Counting",
    desc: "Automatic, accurate rep detection using pose landmark tracking.",
  },
  {
    icon: LineChart,
    title: "Workout Analytics",
    desc: "Detailed session breakdowns with trend charts and performance scores.",
  },
  {
    icon: Wand2,
    title: "Personalized Plans",
    desc: "AI builds weekly programs based on your goals, history, and recovery.",
  },
  {
    icon: TrendingUp,
    title: "Progress Tracking",
    desc: "Visualize strength gains, streaks, and milestones over time.",
  },
  {
    icon: Cpu,
    title: "Smart Recommendations",
    desc: "Real-time coaching cues and post-workout improvement suggestions.",
  },
];

export default function Features() {
  return (
    <section id="features" className="py-24 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, ease: "easeOut" }}
          className="text-center max-w-2xl mx-auto mb-16"
        >
          <div className="text-xs font-semibold uppercase tracking-[0.2em] text-[#00D084] mb-4">
            Smart Features
          </div>
          <h2 className="text-4xl md:text-5xl font-bold text-[#F5F5F5] tracking-tight">
            Everything You Need to Train Smarter
          </h2>
          <p className="mt-5 text-lg text-[#B0B0B0]">
            Six powerful AI tools that work together to give you a personal trainer experience at
            home.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {features.map((f, i) => (
            <motion.div
              key={f.title}
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: i * 0.1, ease: "easeOut" }}
              className="group bg-[#1E1E1E] rounded-2xl p-6 border border-[#2A2A2A] transition-all duration-300 hover:-translate-y-1 hover:border-[#00D084] hover:shadow-[0_0_20px_rgba(0,208,132,0.15)]"
            >
              <div className="w-11 h-11 rounded-xl bg-[#00D084]/10 border border-[#00D084]/20 flex items-center justify-center mb-5">
                <f.icon size={20} className="text-[#00D084]" />
              </div>
              <h3 className="text-lg font-semibold text-[#F5F5F5] mb-2">{f.title}</h3>
              <p className="text-sm text-[#B0B0B0] leading-relaxed">{f.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
