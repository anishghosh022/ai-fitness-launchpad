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
    <section id="how-it-works" className="py-24 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto">
        <motion.h2
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, ease: "easeOut" }}
          className="text-4xl md:text-5xl font-bold text-[#F5F5F5] text-center mb-20 tracking-tight"
        >
          Start Training in 3 Simple Steps
        </motion.h2>

        <div className="relative grid grid-cols-1 md:grid-cols-3 gap-10 md:gap-6">
          <div className="hidden md:block absolute top-10 left-[16%] right-[16%] h-px border-t-2 border-dashed border-[#00D084]/30" />

          {steps.map((s, i) => (
            <motion.div
              key={s.title}
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: i * 0.15, ease: "easeOut" }}
              className="relative text-center flex flex-col items-center"
            >
              <div className="relative z-10 w-20 h-20 rounded-full bg-[#0D0D0D] border-2 border-[#00D084] flex items-center justify-center mb-6 shadow-[0_0_30px_rgba(0,208,132,0.25)]">
                <s.icon size={26} className="text-[#00D084]" />
                <span className="absolute -top-2 -right-2 w-7 h-7 rounded-full bg-[#00D084] text-[#0D0D0D] text-sm font-bold flex items-center justify-center">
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
