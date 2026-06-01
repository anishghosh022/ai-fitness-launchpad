import { motion } from "framer-motion";
import { Sparkles, Activity, Brain, Trophy } from "lucide-react";

const insights = [
  {
    icon: Activity,
    title: "Recovery Suggestion",
    body: "Your legs need 24h rest. Try upper body tomorrow.",
  },
  {
    icon: Sparkles,
    title: "Intensity Feedback",
    body: "Great job! Workout intensity 15% higher than last week.",
  },
  {
    icon: Brain,
    title: "Personalized Recommendation",
    body: "Based on your goals, add 10min cardio 3x/week.",
  },
  {
    icon: Trophy,
    title: "Consistency Analysis",
    body: "You're in the top 10% of users! Keep the streak.",
  },
];

export default function AIInsights() {
  return (
    <section aria-label="AI insights">
      <h2 className="text-lg font-semibold text-[#F5F5F5] mb-4">AI Insights</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {insights.map((i, idx) => {
          const Icon = i.icon;
          return (
            <motion.div
              key={i.title}
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: idx * 0.08, duration: 0.4 }}
              className="relative rounded-2xl bg-[#1E1E1E] p-5 overflow-hidden"
            >
              <div className="absolute inset-0 rounded-2xl p-px bg-gradient-to-br from-[#00D084]/40 via-[#00D084]/5 to-transparent">
                <div className="h-full w-full rounded-2xl bg-[#1E1E1E]" />
              </div>
              <div className="relative">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#00D084]/10">
                    <Icon className="h-4 w-4 text-[#00D084]" />
                  </div>
                  <span className="text-[10px] font-bold tracking-wider rounded-md bg-[#00D084]/15 text-[#00D084] px-2 py-0.5">
                    AI
                  </span>
                </div>
                <h3 className="text-sm font-semibold text-[#F5F5F5]">{i.title}</h3>
                <p className="mt-1 text-sm text-[#B0B0B0] leading-relaxed">{i.body}</p>
              </div>
            </motion.div>
          );
        })}
      </div>
    </section>
  );
}