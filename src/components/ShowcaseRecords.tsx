import { motion } from "framer-motion";
import { CheckCircle2 } from "lucide-react";

const bullets = [
  "8+ exercises: Core, Strength, HIIT, Full Body",
  "AI form score on every session — averaged at 93%",
  "Best session and best form score stored permanently",
  "AI Improvement Tracking vs. last 30 days",
];

export default function ShowcaseRecords() {
  return (
    <section className="py-24 md:py-32 px-4 sm:px-6 lg:px-8 scroll-mt-20 overflow-hidden bg-[#0f1011]">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 lg:gap-24 items-center">
          {/* Phone mockup with floating stat cards */}
          <motion.div
            initial={{ opacity: 0, x: -40 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, ease: "easeOut" }}
            className="relative flex items-center justify-center min-h-[420px]"
          >
            {/* Green radial glow behind phone */}
            <div
              aria-hidden
              className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[380px] h-[380px] rounded-full bg-[radial-gradient(circle,rgba(0,229,160,0.10)_0%,transparent_70%)] z-[1] pointer-events-none"
            />

            {/* Tight wrapper — phone + cards positioned relative to it */}
            <div className="relative z-[2] w-[260px]">
              {/* Phone */}
              <div className="rounded-[36px] border-[1.5px] border-white/[0.15] bg-[#090909] shadow-[0_40px_80px_rgba(0,0,0,0.7)] overflow-hidden">
                <img
                  src="/images/personal-goals.png"
                  alt="FORMAI personal records dashboard showing best reps and form scores per exercise"
                  className="block w-full h-auto rounded-[34px]"
                />
              </div>

              {/* Best Form card — top-left, overlapping phone edge */}
              <div className="hidden md:block absolute z-[4] top-[60px] left-[-50px] min-w-[150px] rounded-[14px] border border-white/[0.13] bg-[rgba(10,10,12,0.93)] backdrop-blur-[16px] px-5 py-4 motion-safe:animate-[float-gentle_3.5s_ease-in-out_infinite]">
                <div className="text-[10px] font-bold uppercase tracking-[0.5px] text-[#52585f] mb-1.5">
                  Best Form
                </div>
                <div className="font-['Space_Grotesk'] text-[28px] font-extrabold text-[#00e5a0] tracking-[-1px] leading-none">
                  93%
                </div>
                <div className="mt-1 text-[11px] text-[#52585f]">Highest AI score</div>
              </div>

              {/* Best Session card — bottom-right, overlapping phone edge */}
              <div className="hidden md:block absolute z-[4] bottom-[60px] right-[-50px] min-w-[140px] rounded-[14px] border border-white/[0.13] bg-[rgba(10,10,12,0.93)] backdrop-blur-[16px] px-5 py-4 motion-safe:animate-[float-gentle_3.5s_ease-in-out_infinite] motion-safe:[animation-delay:0.6s]">
                <div className="text-[10px] font-bold uppercase tracking-[0.5px] text-[#52585f] mb-1.5">
                  Best Session
                </div>
                <div className="font-['Space_Grotesk'] text-[28px] font-extrabold text-[#00e5a0] tracking-[-1px] leading-none">
                  42
                </div>
                <div className="mt-1 text-[11px] text-[#52585f]">kcal burned</div>
              </div>
            </div>
          </motion.div>

          {/* Text */}
          <motion.div
            initial={{ opacity: 0, x: 40 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, ease: "easeOut" }}
          >
            <div className="flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#00e5a0] mb-6">
              <span className="h-px w-5 bg-[#00e5a0]" />
              Personal Records
            </div>
            <h2 className="font-['Space_Grotesk'] font-extrabold text-[46px] leading-[1.05] tracking-[-2px] text-[#F5F5F5]">
              Every rep.
              <br />
              Every record.
              <br />
              <span className="text-[#00e5a0]">Tracked.</span>
            </h2>
            <p className="mt-6 text-lg text-[#B0B0B0] leading-relaxed max-w-lg">
              FORMAI logs your personal bests across every exercise with AI form scores attached to
              every set, every session — automatically.
            </p>

            <ul className="mt-8 space-y-4">
              {bullets.map((point) => (
                <li key={point} className="flex items-start gap-3">
                  <CheckCircle2 size={20} className="text-[#00e5a0] mt-0.5 shrink-0" />
                  <span className="text-[#F5F5F5]/90 leading-relaxed">{point}</span>
                </li>
              ))}
            </ul>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
