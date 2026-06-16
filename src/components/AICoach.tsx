import { motion } from "framer-motion";
import { Radio, LayoutGrid, ShieldCheck } from "lucide-react";

const cards = [
  {
    icon: Radio,
    title: "Real-Time AI Guidance",
    desc: "FORMAI watches every movement and delivers instant audio feedback — correcting form, calling reps, and keeping you safe from injury.",
  },
  {
    icon: LayoutGrid,
    title: "Personalized Workout Intelligence",
    desc: "The AI adapts your workout intensity, volume, and exercise selection based on your progress and long-term performance trends.",
  },
  {
    icon: ShieldCheck,
    title: "Smart Form Correction",
    desc: "Advanced pose detection identifies misalignment before it leads to injury — with specific cues like knee caving and back rounding on every rep.",
  },
];

export default function AICoach() {
  return (
    <section
      id="ai-coach"
      className="bg-[#0f1011] py-[110px] px-[6%] scroll-mt-20 max-[480px]:py-12 max-[480px]:px-[4%]"
    >
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        className="max-w-2xl mb-16"
      >
        <div className="flex items-center gap-2 mb-[14px]">
          <span className="h-[2px] w-5 bg-[#00e5a0]" />
          <span className="text-[11px] font-bold uppercase tracking-[1.4px] text-[#00e5a0]">
            AI Coach
          </span>
        </div>
        <h2 className="font-['Space_Grotesk'] font-extrabold text-[clamp(28px,3.5vw,46px)] leading-[1.06] tracking-[-2px] mb-[14px] text-[#F5F5F5]">
          Meet your AI coach
        </h2>
        <p className="text-[17px] leading-[1.7] text-[#8a9199]">
          A coach that sees, learns, and adapts — built into every rep, every session, every week.
        </p>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-[14px] md:gap-5">
        {cards.map((c, i) => (
          <motion.div
            key={c.title}
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: i * 0.1, ease: "easeOut" }}
            className="group relative overflow-hidden rounded-[20px] border border-white/[0.07] bg-[#1a1b1d] p-[30px] max-[480px]:p-5 transition-[border-color,transform,box-shadow] duration-[250ms] hover:border-[#00e5a0]/[0.35] hover:-translate-y-[6px] hover:shadow-[0_16px_32px_rgba(0,0,0,0.4)] after:content-[''] after:absolute after:-top-[60px] after:-right-[60px] after:w-[160px] after:h-[160px] after:rounded-full after:bg-[radial-gradient(circle,rgba(0,229,160,0.06)_0%,transparent_70%)] after:pointer-events-none"
          >
            <div className="relative z-[1] w-12 h-12 rounded-[13px] bg-[#00e5a0]/[0.08] border border-[#00e5a0]/[0.22] flex items-center justify-center mb-[22px] transition-transform duration-[250ms] group-hover:scale-[1.08]">
              <c.icon size={22} strokeWidth={1.8} className="text-[#00e5a0]" />
            </div>
            <h3 className="relative z-[1] font-['Space_Grotesk'] font-bold text-[17px] tracking-[-0.3px] mb-[10px] text-[#f0f2f6]">
              {c.title}
            </h3>
            <p className="relative z-[1] text-sm leading-[1.68] text-[#8a9199]">{c.desc}</p>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
