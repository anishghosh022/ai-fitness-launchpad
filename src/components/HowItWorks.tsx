import { motion } from "framer-motion";
import { Zap, Camera, BarChart3 } from "lucide-react";

const steps = [
  {
    icon: Zap,
    title: "Set Up Your Profile",
    desc: "Tell FORMAI your goals, fitness level, and available equipment.",
  },
  {
    icon: Camera,
    title: "Start Your Workout",
    desc: "Point your camera and let the AI track every movement in real time.",
  },
  {
    icon: BarChart3,
    title: "Track Your Progress",
    desc: "Review your analytics, form scores, and personalized next steps.",
  },
];

export default function HowItWorks() {
  return (
    <section id="how-it-works" className="py-24 md:py-32 px-4 sm:px-6 lg:px-8 scroll-mt-20">
      <div className="max-w-6xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, ease: "easeOut" }}
          className="text-center max-w-2xl mx-auto mb-16"
        >
          <div className="text-xs font-semibold uppercase tracking-[0.2em] text-[#00F5A0] mb-4">
            Getting Started
          </div>
          <h2 className="text-4xl md:text-5xl lg:text-6xl font-bold text-[#F5F5F5] tracking-tight">
            Start Training in 3 Simple Steps
          </h2>
          <p className="mt-5 text-lg text-[#B0B0B0]">
            From setup to your first AI-tracked rep in minutes — no equipment required.
          </p>
        </motion.div>

        <div className="relative grid grid-cols-1 md:grid-cols-3 gap-10 md:gap-6">
          <motion.div
            aria-hidden
            initial={{ scaleX: 0 }}
            whileInView={{ scaleX: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 1, ease: "easeOut", delay: 0.2 }}
            style={{ transformOrigin: "left" }}
            className="hidden md:block absolute top-12 left-[16%] right-[16%] h-px bg-gradient-to-r from-[#00F5A0]/60 via-[#00F5A0]/30 to-[#00F5A0]/60"
          />

          {steps.map((s, i) => (
            <motion.div
              key={s.title}
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: i * 0.15, ease: "easeOut" }}
              className="group relative text-center flex flex-col items-center rounded-3xl p-8 transition-all duration-300 hover:bg-white/[0.04] hover:-translate-y-1"
            >
              <div className="relative z-10 w-24 h-24 rounded-full bg-gradient-to-br from-[#00F5A0]/10 to-white/[0.02] border-2 border-[#00F5A0] flex items-center justify-center mb-6 shadow-[0_0_30px_rgba(0,245,160,0.25)] transition-transform duration-300 group-hover:scale-105 group-hover:shadow-[0_0_40px_rgba(0,245,160,0.4)]">
                <s.icon size={28} className="text-[#00F5A0]" />
                <span className="absolute -top-2 -right-2 w-8 h-8 rounded-full bg-[#00F5A0] text-[#050505] text-sm font-bold flex items-center justify-center">
                  {i + 1}
                </span>
              </div>
              <h3 className="text-xl font-semibold text-[#F5F5F5] mb-3">{s.title}</h3>
              <p className="text-[#B0B0B0] max-w-xs">{s.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
