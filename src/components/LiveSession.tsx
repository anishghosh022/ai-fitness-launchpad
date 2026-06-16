import { motion } from "framer-motion";
import { CheckCircle2, Check } from "lucide-react";

const bullets = [
  "Automatic rep counting — no wearables or sensors needed",
  "Instant audio cues when your form breaks down mid-rep",
  '"Perfect Form" badge when you nail technique consistently',
  "Form score, calories, and duration tracked every session",
];

export default function LiveSession() {
  return (
    <section id="live-session" className="py-24 md:py-32 px-4 sm:px-6 lg:px-8 scroll-mt-20 overflow-hidden">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 lg:gap-24 items-center">
          {/* Text */}
          <motion.div
            initial={{ opacity: 0, x: -40 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, ease: "easeOut" }}
          >
            <div className="flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.2em] text-[#00e5a0] mb-6">
              <span className="h-px w-8 bg-[#00e5a0]" />
              Live Session
            </div>
            <h2 className="text-4xl md:text-5xl lg:text-6xl font-bold text-[#F5F5F5] tracking-tight leading-[1.1]">
              Your AI trainer watches every rep
            </h2>
            <p className="mt-6 text-lg text-[#B0B0B0] leading-relaxed max-w-lg">
              FORMAI's computer vision tracks 33 body landmarks using MediaPipe Pose — analyzing
              knee angles, back alignment, and depth on every single movement, in real time.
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

          {/* Phone mockup with floating stat cards */}
          <motion.div
            initial={{ opacity: 0, x: 40 }}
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

            {/* Phone */}
            <div className="relative z-[2] w-[260px] rounded-[36px] border-[1.5px] border-white/[0.15] bg-[#090909] shadow-[0_40px_80px_rgba(0,0,0,0.7)] overflow-hidden">
              <img
                src="/images/ai-workout-preview.png"
                alt="FORMAI live AI workout screen showing rep count and form score"
                className="block w-full h-auto rounded-[34px]"
              />
            </div>

            {/* Form Score card — bottom-left, overlapping phone */}
            <div className="hidden md:block absolute z-[4] bottom-[60px] left-[-50px] min-w-[150px] rounded-[14px] border border-white/[0.13] bg-[rgba(10,10,12,0.93)] backdrop-blur-[16px] px-5 py-4 motion-safe:animate-[float-gentle_3.5s_ease-in-out_infinite]">
              <div className="text-[10px] font-bold uppercase tracking-[0.5px] text-[#52585f] mb-1.5">
                Form Score
              </div>
              <div className="font-['Space_Grotesk'] text-[28px] font-extrabold text-[#00e5a0] tracking-[-1px] leading-none">
                93%
              </div>
              <div className="mt-1 text-[11px] text-[#52585f]">This session</div>
              <div className="mt-2 inline-flex items-center gap-1 rounded-full bg-[rgba(0,229,160,0.12)] text-[#00e5a0] text-[10px] font-bold px-2.5 py-[3px]">
                <Check size={11} /> Perfect Form
              </div>
            </div>

            {/* Reps Done card — top-right, overlapping phone */}
            <div className="hidden md:block absolute z-[4] top-[60px] right-[-50px] min-w-[140px] rounded-[14px] border border-white/[0.13] bg-[rgba(10,10,12,0.93)] backdrop-blur-[16px] px-5 py-4 motion-safe:animate-[float-gentle_3.5s_ease-in-out_infinite] motion-safe:[animation-delay:0.6s]">
              <div className="text-[10px] font-bold uppercase tracking-[0.5px] text-[#52585f] mb-1.5">
                Reps Done
              </div>
              <div className="font-['Space_Grotesk'] text-[28px] font-extrabold text-[#00e5a0] tracking-[-1px] leading-none">
                4
              </div>
              <div className="mt-1 text-[11px] text-[#52585f]">Squats · 37s</div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
