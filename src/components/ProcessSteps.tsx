import { motion } from "framer-motion";
import { User, Video, TrendingUp } from "lucide-react";

const steps = [
  {
    number: "01",
    icon: User,
    title: "Set Up Your Profile",
    desc: "Tell FORMAI your goals, fitness level, and available equipment. The AI calibrates to your body in under 2 minutes.",
  },
  {
    number: "02",
    icon: Video,
    title: "Start Your Workout",
    desc: "Point your camera and let the AI track every movement in real time. FORMAI counts reps, scores form, and coaches you live.",
  },
  {
    number: "03",
    icon: TrendingUp,
    title: "Review Your Progress",
    desc: "After every session, check your analytics, form scores, and AI coach insights. Your plan updates automatically.",
  },
];

export default function ProcessSteps() {
  return (
    <section id="how-it-works" className="bg-[#141516] py-[110px] px-[6%] scroll-mt-20 max-[480px]:py-12 max-[480px]:px-[4%]">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        className="max-w-[600px] mx-auto text-center mb-[72px]"
      >
        <div className="flex items-center justify-center gap-2 mb-[14px]">
          <span className="h-[2px] w-5 bg-[#00e5a0]" />
          <span className="text-[11px] font-bold uppercase tracking-[1.4px] text-[#00e5a0]">
            The Process
          </span>
        </div>
        <h2 className="font-['Space_Grotesk'] font-extrabold text-[clamp(28px,3.5vw,46px)] leading-[1.06] tracking-[-2px] mb-[14px] text-[#F5F5F5]">
          Start training in 3 simple steps
        </h2>
        <p className="text-[17px] leading-[1.7] text-[#8a9199]">
          No setup, no equipment, no gym. Just open FORMAI, point your camera, and start moving.
        </p>
      </motion.div>

      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-[2px] bg-white/[0.07] rounded-[16px] md:rounded-[20px] overflow-hidden">
        {steps.map((step, i) => (
          <motion.div
            key={step.number}
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: i * 0.1, ease: "easeOut" }}
            className="group bg-[#1a1b1d] px-8 py-10 max-[480px]:px-5 max-[480px]:py-6 transition-[background-color,box-shadow] duration-[250ms] hover:bg-[#202124] hover:shadow-[inset_0_0_0_1px_rgba(0,229,160,0.2)]"
          >
            <div className="font-['Space_Grotesk'] font-extrabold text-[64px] text-white/[0.04] leading-none tracking-[-4px] mb-[-8px]">
              {step.number}
            </div>
            <div className="relative z-[1] w-[52px] h-[52px] rounded-[14px] bg-[#00e5a0]/[0.08] border border-[#00e5a0]/[0.22] flex items-center justify-center mb-5 transition-transform duration-[250ms] group-hover:scale-[1.08]">
              <step.icon size={24} strokeWidth={1.8} className="text-[#00e5a0]" />
            </div>
            <h3 className="font-['Space_Grotesk'] font-bold text-[18px] tracking-[-0.4px] mb-3 text-[#f0f2f6]">
              {step.title}
            </h3>
            <p className="text-sm leading-[1.7] text-[#8a9199]">{step.desc}</p>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
