import { motion } from "framer-motion";
import { Play } from "lucide-react";

const stats = [
  { value: "93", accent: "%", label: "Avg AI form score" },
  { value: "Real-", accent: "time", label: "Pose detection" },
  { value: "0", accent: "kg", label: "Equipment needed" },
  { value: "4", accent: "x", label: "Faster improvement" },
];

export default function Hero() {
  return (
    <section
      id="hero"
      className="relative min-h-screen flex items-center px-4 sm:px-6 lg:px-8 pt-24 lg:pt-[100px] pb-16 overflow-hidden scroll-mt-20"
    >
      {/* Background image */}
      <div aria-hidden className="absolute inset-0 z-0">
        <img
          src="/images/gym-background.jpeg"
          alt=""
          className="absolute inset-0 w-full h-full object-cover object-center opacity-[0.32]"
        />
        <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(8,9,10,0.88)_0%,rgba(8,9,10,0.45)_50%,rgba(8,9,10,0.10)_100%)]" />
      </div>

      <div className="relative z-10 w-full max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-[45fr_55fr] gap-16 lg:gap-12 items-center">
          {/* Left column */}
          <div className="text-center lg:text-left">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-[#00e5a0]/30 bg-[#00e5a0]/10 text-[#00e5a0] text-xs font-semibold uppercase tracking-[0.15em] mb-10"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-[#00e5a0] animate-pulse" />
              AI-Powered Fitness Trainer
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="font-['Space_Grotesk'] font-extrabold text-5xl sm:text-6xl md:text-7xl lg:text-[72px] leading-none tracking-[-0.028em] text-white"
            >
              LESS PLANNING.
              <br />
              <span className="text-[#00e5a0]">MORE GAINS.</span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="mt-6 text-lg text-[#8a9199] max-w-[480px] mx-auto lg:mx-0 leading-relaxed"
            >
              FORMAI uses computer vision to count your reps, correct your form in real time, and
              build a program that evolves with you — no trainer, no gym required.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.3 }}
              className="mt-10 flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4"
            >
              <a href="/ai-workout">
                <button className="bg-[#00e5a0] text-black font-bold text-base rounded-[8px] px-7 py-3.5 hover:bg-[#00e5a0]/90 transition-colors">
                  Analyse My Form Free
                </button>
              </a>
              <a
                href="#ai-coach"
                className="inline-flex items-center justify-center gap-2 bg-[#1a1b1d] text-white font-semibold text-base rounded-[8px] border border-white/[0.15] px-7 py-3.5 hover:border-white/30 transition-colors"
              >
                <Play size={16} className="fill-current" /> Watch Demo
              </a>
            </motion.div>

            {/* Stats row */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.6, delay: 0.4 }}
              className="mt-9 pt-8 border-t border-white/[0.08] flex"
            >
              {stats.map((stat, i) => (
                <div
                  key={stat.label}
                  className={`flex-1 text-left pr-8 ${
                    i < stats.length - 1 ? "border-r border-white/[0.08]" : ""
                  }`}
                >
                  <div className="font-['Space_Grotesk'] font-extrabold text-[36px] leading-none tracking-[-1.5px] text-white mb-1.5">
                    {stat.value}
                    <span className="text-[#00e5a0]">{stat.accent}</span>
                  </div>
                  <div className="mt-1.5 text-[13px] font-normal text-[#52585f]">{stat.label}</div>
                </div>
              ))}
            </motion.div>
          </div>

          {/* Right column — overlapping phone mockups */}
          <div className="relative flex items-center justify-center min-h-[360px] md:min-h-[440px]">
            {/* Phone B — secondary, behind */}
            <div className="absolute right-2 sm:right-6 md:right-10 top-16 sm:top-20 md:top-24 rotate-3 z-[2] w-[170px] sm:w-[200px] md:w-[240px] rounded-[36px] border-[1.5px] border-white/[0.15] bg-[#090909] shadow-[0_40px_80px_rgba(0,0,0,0.7)] overflow-hidden">
              <img
                src="/images/personal-goals.png"
                alt=""
                className="block w-full h-auto rounded-[34px]"
              />
            </div>

            {/* Phone A — primary, front */}
            <div className="relative -rotate-2 z-[3] w-[220px] sm:w-[260px] md:w-[300px] rounded-[36px] border-[1.5px] border-white/[0.15] bg-[#090909] shadow-[0_40px_80px_rgba(0,0,0,0.7)] overflow-hidden">
              <img
                src="/images/ai-workout-preview.png"
                alt="FORMAI live AI workout analysis showing rep count and form score"
                className="block w-full h-auto rounded-[34px]"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
