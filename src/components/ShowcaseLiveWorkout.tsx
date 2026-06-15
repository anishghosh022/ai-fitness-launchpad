import { motion } from "framer-motion";
import { Activity, Repeat, Gauge, Flame, Timer } from "lucide-react";
import PhoneMockup from "@/components/PhoneMockup";
import FloatingBadge from "@/components/FloatingBadge";

const liveStats = [
  { icon: Repeat, value: "8", label: "Reps Counted" },
  { icon: Gauge, value: "90%", label: "Form Score" },
  { icon: Flame, value: "24", label: "Calories" },
  { icon: Timer, value: "03:48", label: "Session Time" },
];

export default function ShowcaseLiveWorkout() {
  return (
    <section className="py-24 md:py-32 px-4 sm:px-6 lg:px-8 scroll-mt-20 overflow-hidden">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 lg:gap-24 items-center">
          {/* Text */}
          <motion.div
            initial={{ opacity: 0, x: -40 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, ease: "easeOut" }}
            className="order-2 lg:order-1"
          >
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-[#00F5A0]/30 bg-[#00F5A0]/10 text-[#00F5A0] text-xs font-semibold uppercase tracking-[0.2em] mb-6">
              <Activity size={12} />
              Live Tracking
            </div>
            <h2 className="text-4xl md:text-5xl lg:text-6xl font-bold text-[#F5F5F5] tracking-tight leading-[1.1]">
              Watch your body.
              <br />
              <span className="text-[#00F5A0]">In real time.</span>
            </h2>
            <p className="mt-6 text-lg text-[#B0B0B0] leading-relaxed max-w-lg">
              FORMAI overlays 33 pose landmarks on your camera feed — tracking every rep, scoring
              your form, and detecting breaks in technique as they happen. This is what it looks
              like.
            </p>

            <div className="mt-8 grid grid-cols-2 sm:grid-cols-4 gap-4 max-w-md">
              {liveStats.map((s) => (
                <div
                  key={s.label}
                  className="rounded-3xl border border-white/[0.08] bg-white/[0.03] backdrop-blur-sm p-5 text-center transition-all duration-300 hover:-translate-y-1 hover:bg-white/[0.06] hover:border-[#00F5A0]/40"
                >
                  <s.icon size={18} className="text-[#00F5A0] mx-auto mb-2" />
                  <div className="text-xl font-bold text-[#F5F5F5]">{s.value}</div>
                  <div className="mt-1 text-xs text-[#B0B0B0]">{s.label}</div>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Screenshot */}
          <div className="order-1 lg:order-2 relative w-fit mx-auto lg:mr-0">
            <PhoneMockup
              src="/images/ai-workout-preview.png"
              alt="FORMAI live AI workout screen tracking reps, form score, and session time"
              className="w-[240px] sm:w-[280px] md:w-[320px]"
            />
            <FloatingBadge
              icon={Activity}
              label="AI Coach Active"
              pulse
              floatDelay={0.4}
              floatDuration={5}
              floatDistance={10}
              className="top-8 -right-4 sm:-right-10"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
