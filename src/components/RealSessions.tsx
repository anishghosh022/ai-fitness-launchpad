import { motion } from "framer-motion";

const workouts = [
  { name: "AI Squats Session", duration: "37s", calories: "2 kcal", score: "93%" },
  { name: "AI Push-ups Session", duration: "36s", calories: "2 kcal", score: "93%" },
  { name: "AI Squats Session", duration: "31s", calories: "2 kcal", score: "93%" },
  { name: "AI Bicep Curl Session", duration: "1m 2s", calories: "3 kcal", score: "93%" },
  { name: "AI Squats Session", duration: "26s", calories: "2 kcal", score: "93%" },
];

const insights = [
  {
    title: "Muscle Gain Focus",
    badge: "Goal",
    badgeClass: "bg-[#00e5a0]/[0.12] text-[#00e5a0]",
    body: "Compound movements with strict form build the most muscle. Focus on squats, lunges, and push-ups — add reps progressively each week.",
  },
  {
    title: "Excellent Form",
    badge: "AI",
    badgeClass: "bg-[rgba(155,114,248,0.12)] text-[#9b72f8]",
    body: "Your recent form score averages 93%. Elite technique — keep executing with precision.",
  },
  {
    title: "This Week",
    badge: "AI",
    badgeClass: "bg-[rgba(155,114,248,0.12)] text-[#9b72f8]",
    body: "Burned 157 kcal across 37 workouts. Outstanding training volume!",
  },
  {
    title: "Recovery Check",
    badge: "AI",
    badgeClass: "bg-[rgba(155,114,248,0.12)] text-[#9b72f8]",
    body: "High training frequency. Prioritize 7–9 hours of sleep and add a mobility session tomorrow.",
  },
];

export default function RealSessions() {
  return (
    <section className="bg-[#0f1011] py-[110px] px-[6%] max-[480px]:py-12 max-[480px]:px-[4%]">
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
            Real Data
          </span>
        </div>
        <h2 className="font-['Space_Grotesk'] font-extrabold text-[clamp(28px,3.5vw,46px)] leading-[1.06] tracking-[-2px] mb-[14px] text-[#F5F5F5]">
          From your real sessions
        </h2>
        <p className="text-[17px] leading-[1.7] text-[#8a9199]">
          Every entry below is pulled directly from the live FORMAI app.
        </p>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-7 items-start">
        {/* Left — workouts table card */}
        <motion.div
          initial={{ opacity: 0, x: -40 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          className="rounded-[18px] border border-white/[0.13] bg-[#1a1b1d] p-[26px]"
        >
          <div className="mb-[14px] text-[10px] font-bold uppercase tracking-[0.6px] text-[#52585f]">
            Recent Workouts
          </div>
          <table className="w-full border-collapse max-[480px]:text-[11px]">
            <thead>
              <tr>
                {["Workout", "Duration", "Calories", "AI Score"].map((col) => (
                  <th
                    key={col}
                    className="border-b border-white/[0.07] px-[6px] pb-[9px] pt-0 text-left text-[10px] font-semibold uppercase tracking-[0.4px] text-[#52585f]"
                  >
                    {col}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {workouts.map((w, i) => (
                <tr key={`${w.name}-${i}`}>
                  <td
                    className={`px-[6px] py-[10px] text-[13px] font-medium text-[#f0f2f6] ${
                      i === workouts.length - 1 ? "" : "border-b border-white/[0.07]"
                    }`}
                  >
                    {w.name}
                  </td>
                  <td
                    className={`px-[6px] py-[10px] text-[13px] text-[#8a9199] ${
                      i === workouts.length - 1 ? "" : "border-b border-white/[0.07]"
                    }`}
                  >
                    {w.duration}
                  </td>
                  <td
                    className={`px-[6px] py-[10px] text-[13px] text-[#8a9199] ${
                      i === workouts.length - 1 ? "" : "border-b border-white/[0.07]"
                    }`}
                  >
                    {w.calories}
                  </td>
                  <td
                    className={`px-[6px] py-[10px] text-[13px] text-[#8a9199] ${
                      i === workouts.length - 1 ? "" : "border-b border-white/[0.07]"
                    }`}
                  >
                    <span className="rounded-full bg-[#00e5a0]/[0.12] px-[9px] py-[2px] text-[11px] font-bold text-[#00e5a0]">
                      {w.score}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </motion.div>

        {/* Right — insights stack */}
        <motion.div
          initial={{ opacity: 0, x: 40 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          className="flex flex-col gap-3"
        >
          {insights.map((card) => (
            <div
              key={card.title}
              className="rounded-[14px] border border-white/[0.07] bg-[#1a1b1d] px-5 py-[18px]"
            >
              <div className="mb-[6px] flex items-start justify-between">
                <span className="font-['Space_Grotesk'] text-[14px] font-bold tracking-[-0.2px] text-[#f0f2f6]">
                  {card.title}
                </span>
                <span
                  className={`ml-2 shrink-0 rounded-full px-2 py-[2px] text-[9px] font-extrabold uppercase ${card.badgeClass}`}
                >
                  {card.badge}
                </span>
              </div>
              <p className="text-[12px] leading-[1.6] text-[#8a9199]">{card.body}</p>
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
