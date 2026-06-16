import { motion } from "framer-motion";
import { Zap, Star } from "lucide-react";

const records = [
  { exercise: "Squats", category: "Full Body", reps: "11", bestForm: "93%" },
  { exercise: "Pushups", category: "Strength", reps: "10", bestForm: "93%" },
  { exercise: "Bicep Curl", category: "Strength", reps: "6", bestForm: "93%" },
  { exercise: "Jumping Jacks", category: "HIIT", reps: "9", bestForm: "90%" },
  { exercise: "Sit-ups", category: "Core", reps: "7", bestForm: "92%" },
  { exercise: "Plank", category: "Core", reps: "16 holds", bestForm: "90%" },
];

const categoryStyles: Record<string, string> = {
  Core: "bg-[rgba(255,140,0,0.12)] text-[#ff8c00]",
  Strength: "bg-[rgba(155,114,248,0.12)] text-[#9b72f8]",
  HIIT: "bg-[rgba(255,77,106,0.12)] text-[#ff4d6a]",
  "Full Body": "bg-[rgba(0,229,160,0.12)] text-[#00e5a0]",
};

const miniStats = [
  {
    icon: Zap,
    value: "42 kcal",
    label: "Best session · highest calories burned",
  },
  {
    icon: Star,
    value: "93%",
    label: "Best form · highest AI score ever",
  },
];

export default function RecordsDashboard() {
  return (
    <section className="bg-[#08090a] py-[110px] px-[6%] max-[480px]:py-12 max-[480px]:px-[4%]">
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
            Dashboard
          </span>
        </div>
        <h2 className="font-['Space_Grotesk'] font-extrabold text-[clamp(28px,3.5vw,46px)] leading-[1.06] tracking-[-2px] mb-[14px] text-[#F5F5F5]">
          Your records, beautifully visualized
        </h2>
        <p className="text-[17px] leading-[1.7] text-[#8a9199]">
          Every exercise scored, sorted, and compared automatically after every session.
        </p>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-[1fr_1.1fr] gap-10 items-start">
        {/* Left — phone column */}
        <motion.div
          initial={{ opacity: 0, x: -40 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          className="mx-auto w-full max-w-[280px] py-5"
        >
          <img
            src="/images/personal-goals.png"
            alt="FORMAI personal records dashboard on mobile"
            className="mx-auto block h-auto w-full max-w-[260px] rounded-[36px] border-[1.5px] border-white/[0.12] bg-[#090909] object-contain shadow-[0_40px_80px_rgba(0,0,0,0.45)]"
          />
          <span className="block w-fit mx-auto mt-5 rounded-full border border-[#00e5a0]/[0.22] bg-[#00e5a0]/[0.10] px-5 py-2 text-[13px] font-bold text-[#00e5a0] motion-safe:animate-[float-gentle_3.5s_ease-in-out_infinite]">
            📊 Live from the FORMAI app
          </span>
        </motion.div>

        {/* Right — data column */}
        <motion.div
          initial={{ opacity: 0, x: 40 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          className="flex flex-col gap-4"
        >
          {/* A) Score card */}
          <div className="flex items-center gap-6 rounded-[20px] border border-[#00e5a0]/[0.22] bg-gradient-to-br from-[#0a1f14] to-[#061209] p-7 max-[767px]:flex-col max-[767px]:text-center">
            <div className="flex h-[100px] w-[100px] shrink-0 flex-col items-center justify-center rounded-full border-[3px] border-[#00e5a0]/[0.22] bg-[#00e5a0]/[0.05] max-[767px]:mx-auto">
              <span className="font-['Space_Grotesk'] text-[28px] font-extrabold leading-none text-[#00e5a0]">
                93
              </span>
              <span className="mt-0.5 text-[11px] text-[#52585f]">% avg</span>
            </div>
            <div>
              <h4 className="font-['Space_Grotesk'] text-[18px] font-bold mb-1.5 text-[#f0f2f6]">
                Elite AI Form Score
              </h4>
              <p className="text-[13px] leading-[1.6] text-[#8a9199]">
                Your average across all sessions this week. Top 5% of FORMAI athletes.
              </p>
              <span className="mt-2.5 inline-flex rounded-full border border-[#00e5a0]/[0.22] bg-[#00e5a0]/[0.10] px-3 py-1 text-[11px] font-bold text-[#00e5a0]">
                🏆 Elite Level Performance
              </span>
            </div>
          </div>

          {/* B) Exercise table card */}
          <div className="overflow-hidden rounded-[20px] border border-white/[0.13] bg-[#1a1b1d]">
            <div className="flex items-center justify-between border-b border-white/[0.07] px-[22px] py-5">
              <span className="font-['Space_Grotesk'] text-[15px] font-bold text-[#f0f2f6]">
                Personal Records
              </span>
              <span className="text-[11px] text-[#52585f]">All time bests</span>
            </div>
            <table className="w-full border-collapse">
              <thead>
                <tr>
                  {["Exercise", "Category", "Reps", "Best Form"].map((col) => (
                    <th
                      key={col}
                      className="border-b border-white/[0.07] bg-[#202124] px-[22px] py-3 text-left text-[10px] font-bold uppercase tracking-[0.5px] text-[#52585f] max-[480px]:px-[10px] max-[480px]:py-[9px] max-[480px]:text-[11px]"
                    >
                      {col}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {records.map((r, i) => (
                  <tr key={r.exercise}>
                    <td
                      className={`px-[22px] py-[13px] text-[13px] font-medium text-[#f0f2f6] max-[480px]:px-[10px] max-[480px]:py-[9px] max-[480px]:text-[11px] ${
                        i === records.length - 1 ? "" : "border-b border-white/[0.07]"
                      }`}
                    >
                      {r.exercise}
                    </td>
                    <td
                      className={`px-[22px] py-[13px] text-[13px] text-[#8a9199] max-[480px]:px-[10px] max-[480px]:py-[9px] max-[480px]:text-[11px] ${
                        i === records.length - 1 ? "" : "border-b border-white/[0.07]"
                      }`}
                    >
                      <span
                        className={`rounded-full px-[7px] py-[2px] text-[9px] font-extrabold uppercase ${categoryStyles[r.category]}`}
                      >
                        {r.category}
                      </span>
                    </td>
                    <td
                      className={`px-[22px] py-[13px] text-[13px] text-[#8a9199] max-[480px]:px-[10px] max-[480px]:py-[9px] max-[480px]:text-[11px] ${
                        i === records.length - 1 ? "" : "border-b border-white/[0.07]"
                      }`}
                    >
                      {r.reps}
                    </td>
                    <td
                      className={`px-[22px] py-[13px] text-[13px] max-[480px]:px-[10px] max-[480px]:py-[9px] max-[480px]:text-[11px] font-['Space_Grotesk'] font-extrabold text-[#00e5a0] ${
                        i === records.length - 1 ? "" : "border-b border-white/[0.07]"
                      }`}
                    >
                      {r.bestForm}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* C) Mini stats row */}
          <div className="grid grid-cols-2 gap-[14px]">
            {miniStats.map((s) => (
              <div
                key={s.value}
                className="flex items-center gap-4 rounded-2xl border border-white/[0.07] bg-[#1a1b1d] px-[22px] py-5"
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] border border-[#00e5a0]/[0.22] bg-[#00e5a0]/[0.08]">
                  <s.icon size={18} strokeWidth={2} className="text-[#00e5a0]" />
                </div>
                <div>
                  <div className="mb-[3px] font-['Space_Grotesk'] text-[22px] font-extrabold tracking-[-1px] text-[#f0f2f6]">
                    {s.value}
                  </div>
                  <div className="text-[11px] text-[#52585f]">{s.label}</div>
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
