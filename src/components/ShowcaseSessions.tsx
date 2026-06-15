import { motion } from "framer-motion";
import { History, CheckCircle2, Activity } from "lucide-react";
import PhoneMockup from "@/components/PhoneMockup";
import FloatingBadge from "@/components/FloatingBadge";

const points = [
  "Every session logged automatically — duration, calories, and AI form score.",
  "AI insights surface what's working, and what needs recovery, after each workout.",
  "Weekly summaries highlight trends in volume, consistency, and form quality.",
];

export default function ShowcaseSessions() {
  return (
    <section className="py-24 md:py-32 px-4 sm:px-6 lg:px-8 scroll-mt-20 overflow-hidden bg-[#0A0A0A]">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 lg:gap-24 items-center">
          {/* Screenshot */}
          <div className="relative mx-auto flex w-full max-w-[300px] items-center justify-center py-5">
            <PhoneMockup
              src="/images/recent-workout.png"
              alt="FORMAI recent workouts and AI insights showing session history and recovery recommendations"
              className="block h-auto w-full max-w-[260px] object-contain"
            />
            <FloatingBadge
              icon={Activity}
              value="12"
              label="Live Rep Counter"
              floatDelay={0.3}
              floatDuration={4.5}
              floatDistance={-10}
              className="bottom-6 -right-4 sm:-right-10"
            />
          </div>

          {/* Text */}
          <motion.div
            initial={{ opacity: 0, x: 40 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, ease: "easeOut" }}
          >
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-[#00F5A0]/30 bg-[#00F5A0]/10 text-[#00F5A0] text-xs font-semibold uppercase tracking-[0.2em] mb-6">
              <History size={12} />
              Session History
            </div>
            <h2 className="text-4xl md:text-5xl lg:text-6xl font-bold text-[#F5F5F5] tracking-tight leading-[1.1]">
              Insights from
              <br />
              <span className="text-[#00F5A0]">every real session.</span>
            </h2>
            <p className="mt-6 text-lg text-[#B0B0B0] leading-relaxed max-w-lg">
              Every set you complete feeds FORMAI's coaching engine — building a session history and
              a stream of AI insights that get sharper the more you train.
            </p>

            <ul className="mt-8 space-y-4">
              {points.map((point) => (
                <li key={point} className="flex items-start gap-3">
                  <CheckCircle2 size={20} className="text-[#00F5A0] mt-0.5 shrink-0" />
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
