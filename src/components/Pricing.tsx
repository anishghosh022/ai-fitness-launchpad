import { useState } from "react";
import { motion } from "framer-motion";
import { Check } from "lucide-react";

const plans = [
  {
    name: "Free",
    monthly: 0,
    yearly: 0,
    features: ["5 workouts/month", "Basic rep counting", "Posture alerts", "7-day history"],
    cta: "Get Started",
    style: "outline" as const,
  },
  {
    name: "Pro",
    monthly: 12.99,
    yearly: 10.39,
    features: [
      "Unlimited workouts",
      "Advanced analytics",
      "AI personalized plans",
      "1-year history",
      "Priority support",
    ],
    cta: "Start Free Trial",
    style: "popular" as const,
  },
  {
    name: "Elite",
    monthly: 24.99,
    yearly: 19.99,
    features: [
      "Everything in Pro",
      "Live AI coaching",
      "Biomechanical analysis",
      "Nutrition tracking",
      "1-on-1 support",
    ],
    cta: "Go Elite",
    style: "elite" as const,
  },
];

export default function Pricing() {
  const [yearly, setYearly] = useState(false);

  return (
    <section id="pricing" className="py-24 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, ease: "easeOut" }}
          className="text-center max-w-2xl mx-auto mb-12"
        >
          <h2 className="text-4xl md:text-5xl font-bold text-[#F5F5F5] tracking-tight">
            Simple, Transparent Pricing
          </h2>
        </motion.div>

        <div className="flex items-center justify-center gap-4 mb-12">
          <span className={`text-sm ${!yearly ? "text-[#F5F5F5]" : "text-[#B0B0B0]"}`}>
            Monthly
          </span>
          <button
            role="switch"
            aria-checked={yearly}
            aria-label="Toggle yearly billing"
            onClick={() => setYearly(!yearly)}
            className={`relative w-12 h-6 rounded-full transition-colors ${yearly ? "bg-[#00D084]" : "bg-[#2A2A2A]"}`}
          >
            <span
              className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-[#F5F5F5] transition-transform ${yearly ? "translate-x-6" : ""}`}
            />
          </button>
          <span className={`text-sm ${yearly ? "text-[#F5F5F5]" : "text-[#B0B0B0]"}`}>Yearly</span>
          {yearly && (
            <span className="text-xs px-2 py-0.5 rounded-full bg-[#00D084]/15 text-[#00D084] border border-[#00D084]/30 font-medium">
              Save 20%
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 max-w-5xl mx-auto">
          {plans.map((p, i) => {
            const price = yearly ? p.yearly : p.monthly;
            const isPopular = p.style === "popular";
            const isElite = p.style === "elite";
            return (
              <motion.div
                key={p.name}
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: i * 0.1, ease: "easeOut" }}
                className={`relative rounded-2xl p-7 border transition-all ${
                  isPopular
                    ? "bg-[#1E1E1E] border-[#00D084] shadow-[0_0_40px_rgba(0,208,132,0.2)] md:-translate-y-2"
                    : isElite
                      ? "bg-[#0D1F14] border-[#00D084]"
                      : "bg-[#1E1E1E] border-[#2A2A2A]"
                }`}
              >
                {isPopular && (
                  <span className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-[#00D084] text-[#0D0D0D] text-xs font-bold">
                    Most Popular
                  </span>
                )}
                <h3 className="text-lg font-semibold text-[#F5F5F5]">{p.name}</h3>
                <div className="mt-4 flex items-baseline gap-1">
                  <span className="text-4xl font-bold text-[#F5F5F5]">${price}</span>
                  <span className="text-sm text-[#B0B0B0]">/month</span>
                </div>
                {yearly && p.monthly > 0 && (
                  <div className="mt-1 text-xs text-[#B0B0B0]">billed annually</div>
                )}

                <ul className="mt-6 space-y-3">
                  {p.features.map((f) => (
                    <li key={f} className="flex items-start gap-2 text-sm text-[#B0B0B0]">
                      <Check size={16} className="text-[#00D084] mt-0.5 flex-shrink-0" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>

                <button
                  className={`mt-8 w-full py-3 rounded-full text-sm font-semibold transition-all ${
                    p.style === "outline"
                      ? "border border-[#2A2A2A] text-[#F5F5F5] hover:border-[#F5F5F5]/40"
                      : "bg-[#00D084] text-[#0D0D0D] hover:bg-[#00D084]/90 hover:shadow-[0_0_20px_rgba(0,208,132,0.4)]"
                  }`}
                >
                  {p.cta}
                </button>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
