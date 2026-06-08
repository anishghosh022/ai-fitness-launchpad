import { motion } from "framer-motion";
import { Eye, Brain, Activity, Sparkles } from "lucide-react";

const cards = [
  {
    icon: Eye,
    title: "Real-Time AI Guidance",
    desc: "FORMAI watches your movement live and gives instant feedback during every workout.",
  },
  {
    icon: Brain,
    title: "Personalized Workout Intelligence",
    desc: "AI adapts workout intensity and recommendations based on your progress and recovery.",
  },
  {
    icon: Activity,
    title: "Smart Form Correction",
    desc: "Advanced posture detection helps improve exercise form and reduce injury risk.",
  },
];

export default function AICoach() {
  return (
    <section id="ai-coach" className="py-24 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
      <div
        aria-hidden
        className="absolute inset-x-0 top-1/2 -translate-y-1/2 h-[400px] bg-[radial-gradient(ellipse_at_center,rgba(0,208,132,0.08),transparent_60%)] pointer-events-none"
      />
      <div className="relative max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, ease: "easeOut" }}
          className="text-center max-w-2xl mx-auto mb-16"
        >
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-[#00D084]/30 bg-[#00D084]/10 text-[#00D084] text-xs font-medium mb-6">
            <Sparkles size={12} />
            AI Coach
          </div>
          <h2 className="text-4xl md:text-5xl font-bold text-[#F5F5F5] tracking-tight">
            Meet Your AI Coach
          </h2>
          <p className="mt-5 text-lg text-[#B0B0B0]">
            A coach that sees, learns, and adapts — built into every rep.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {cards.map((c, i) => (
            <motion.div
              key={c.title}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: i * 0.1, ease: "easeOut" }}
              className="group relative bg-gradient-to-b from-[#1E1E1E] to-[#161616] rounded-2xl p-7 border border-[#2A2A2A] hover:border-[#00D084]/60 hover:-translate-y-1 hover:shadow-[0_0_30px_rgba(0,208,132,0.18)] transition-all duration-300"
            >
              <div className="w-12 h-12 rounded-xl bg-[#00D084]/10 border border-[#00D084]/30 flex items-center justify-center mb-5 group-hover:bg-[#00D084]/20 transition-colors">
                <c.icon size={22} className="text-[#00D084]" />
              </div>
              <h3 className="text-lg font-semibold text-[#F5F5F5] mb-2">{c.title}</h3>
              <p className="text-[#B0B0B0] leading-relaxed text-sm">{c.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
