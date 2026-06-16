import { motion } from "framer-motion";
import { PersonStanding, Activity, LineChart, Calendar, TrendingUp, Clock } from "lucide-react";

const features = [
  {
    icon: PersonStanding,
    title: "Real-Time Posture Correction",
    desc: "AI detects misalignment frame-by-frame and flags issues before injury occurs.",
  },
  {
    icon: Activity,
    title: "AI Rep Counting",
    desc: "Accurate, automatic detection using pose landmark tracking — no wearables needed.",
  },
  {
    icon: LineChart,
    title: "Workout Analytics",
    desc: "Visualize strength gains, streaks, and performance trends with beautiful charts.",
  },
  {
    icon: Calendar,
    title: "Personalized Plans",
    desc: "AI builds weekly programs based on your goals, history, and recovery data.",
  },
  {
    icon: TrendingUp,
    title: "Progress Tracking",
    desc: "Visualize strength gains, streaks, and milestones across all exercises.",
  },
  {
    icon: Clock,
    title: "Smart Recommendations",
    desc: "Post-workout coaching cues and improvement suggestions powered by GPT.",
  },
];

export default function SmartFeatures() {
  return (
    <section
      id="features"
      className="bg-[#08090a] py-[110px] px-[6%] scroll-mt-20 max-[480px]:py-12 max-[480px]:px-[4%]"
    >
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        className="max-w-2xl mb-[60px]"
      >
        <div className="flex items-center gap-2 mb-[14px]">
          <span className="h-[2px] w-5 bg-[#00e5a0]" />
          <span className="text-[11px] font-bold uppercase tracking-[1.4px] text-[#00e5a0]">
            Smart Features
          </span>
        </div>
        <h2 className="font-['Space_Grotesk'] font-extrabold text-[clamp(28px,3.5vw,46px)] leading-[1.06] tracking-[-2px] mb-[14px] text-[#F5F5F5]">
          Everything You Need to Train Smarter
        </h2>
        <p className="text-[17px] leading-[1.7] text-[#8a9199]">
          Six powerful AI tools that work together to give you a personal trainer experience at
          home.
        </p>
      </motion.div>

      <div className="grid grid-cols-2 md:grid-cols-3 max-[480px]:grid-cols-1 gap-px bg-white/[0.07] rounded-[20px] overflow-hidden">
        {features.map((f, i) => (
          <motion.div
            key={f.title}
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: i * 0.05, ease: "easeOut" }}
            className="group bg-[#1a1b1d] p-[30px] transition-[background-color,box-shadow] duration-[250ms] hover:bg-[#202124] hover:shadow-[inset_0_0_0_1px_rgba(0,229,160,0.2)]"
          >
            <div className="w-[42px] h-[42px] rounded-[10px] bg-[#00e5a0]/[0.08] border border-[#00e5a0]/[0.22] flex items-center justify-center mb-[18px] transition-transform duration-[250ms] group-hover:scale-[1.08]">
              <f.icon size={20} strokeWidth={1.8} className="text-[#00e5a0]" />
            </div>
            <h3 className="font-['Space_Grotesk'] font-semibold text-[15px] tracking-[-0.3px] mb-2 text-[#f0f2f6]">
              {f.title}
            </h3>
            <p className="text-[13px] leading-[1.6] text-[#8a9199]">{f.desc}</p>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
