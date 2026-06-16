import { useState } from "react";
import { motion } from "framer-motion";
import { Check } from "lucide-react";

const freeFeatures = ["5 AI workouts/month", "Basic rep counting", "Posture alerts", "3-day history"];

const proFeatures = [
  "Unlimited workouts",
  "Advanced analytics",
  "AI personalized plans",
  "Personal records",
  "Full AI insights",
  "Priority support",
];

const eliteFeatures = [
  "Everything in Pro",
  "Nutrition tracking",
  "Biomechanical analysis",
  "Team support",
  "API access",
];

function CheckItem({ label }: { label: string }) {
  return (
    <li className="mb-[10px] flex items-center gap-[10px] text-[13px] text-[#8a9199]">
      <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full border border-[#00e5a0]/[0.22] bg-[#00e5a0]/[0.08]">
        <Check size={9} strokeWidth={3.5} className="text-[#00e5a0]" />
      </span>
      <span>{label}</span>
    </li>
  );
}

function Price() {
  return (
    <div className="flex items-start gap-0">
      <sup className="mt-[10px] inline-block text-[20px] text-[#f0f2f6]">₹</sup>
      <span className="font-['Space_Grotesk'] text-[52px] font-extrabold leading-none tracking-[-3px] text-[#f0f2f6]">
        0
      </span>
      <sub className="mb-[6px] self-end text-sm font-normal text-[#52585f]">/mo</sub>
    </div>
  );
}

export default function Pricing() {
  const [yearly, setYearly] = useState(false);

  return (
    <section
      id="pricing"
      className="bg-[#08090a] py-[110px] px-[6%] scroll-mt-20 max-[480px]:py-12 max-[480px]:px-[4%]"
    >
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        className="mx-auto mb-[60px] max-w-2xl text-center"
      >
        <div className="mb-[14px] flex items-center justify-center gap-2">
          <span className="h-[2px] w-5 bg-[#00e5a0]" />
          <span className="text-[11px] font-bold uppercase tracking-[1.4px] text-[#00e5a0]">
            Pricing
          </span>
        </div>
        <h2 className="mb-[14px] font-['Space_Grotesk'] text-[clamp(28px,3.5vw,46px)] font-extrabold leading-[1.06] tracking-[-2px] text-[#F5F5F5]">
          Simple, transparent pricing
        </h2>
        <p className="text-[17px] leading-[1.7] text-[#8a9199]">
          Start free. Upgrade when you're ready.
        </p>

        <div className="mt-6 flex items-center justify-center gap-3">
          <span className="text-sm text-[#8a9199]">Monthly</span>
          <button
            role="switch"
            aria-checked={yearly}
            aria-label="Toggle yearly billing"
            onClick={() => setYearly(!yearly)}
            className={`relative h-6 w-11 rounded-full border border-white/[0.13] transition-colors duration-300 ${
              yearly ? "bg-[#00e5a0]" : "bg-[#202124]"
            }`}
          >
            <div
              className={`absolute top-[3px] left-[3px] h-4 w-4 rounded-full bg-white transition-transform duration-[250ms] ${
                yearly ? "translate-x-5" : ""
              }`}
            />
          </button>
          <span className="text-sm text-[#8a9199]">Yearly</span>
          <span className="rounded-full bg-[#00e5a0]/[0.12] px-[10px] py-[3px] text-[11px] font-bold text-[#00e5a0]">
            Save 30%
          </span>
        </div>
      </motion.div>

      <div className="mx-auto grid max-w-[420px] grid-cols-1 gap-5 md:max-w-none md:grid-cols-3 md:mx-0">
        {/* FREE */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, ease: "easeOut" }}
          className="rounded-[20px] border border-white/[0.07] bg-[#1a1b1d] p-8 transition-[transform,box-shadow] duration-[250ms] hover:-translate-y-2 hover:shadow-[0_20px_40px_rgba(0,0,0,0.45)]"
        >
          <div className="mb-4 text-[11px] uppercase tracking-[0.8px] text-[#52585f]">Free</div>
          <Price />
          <p className="mb-6 min-h-10 text-[13px] text-[#52585f]">Perfect for getting started</p>
          <button className="mb-6 w-full rounded-[10px] border border-white/[0.13] bg-transparent py-3 text-sm font-bold text-[#f0f2f6]">
            Get Started
          </button>
          <ul>
            {freeFeatures.map((f) => (
              <CheckItem key={f} label={f} />
            ))}
          </ul>
        </motion.div>

        {/* PRO */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.1, ease: "easeOut" }}
          className="order-first md:order-none relative rounded-[20px] border border-[#00e5a0]/[0.35] bg-gradient-to-br from-[#071510] to-[#040d08] p-8 transition-[transform,box-shadow] duration-[250ms] hover:-translate-y-2 hover:shadow-[0_20px_40px_rgba(0,229,160,0.15)]"
        >
          <span className="absolute -top-[13px] left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-[#00e5a0] px-4 py-1 text-[10px] font-extrabold tracking-[0.5px] text-[#03100a]">
            Most Popular
          </span>
          <div className="mb-4 text-[11px] uppercase tracking-[0.8px] text-[#52585f]">Pro</div>
          <Price />
          <p className="mb-6 min-h-10 text-[13px] text-[#52585f]">
            Everything you need to train seriously
          </p>
          <button className="mb-6 w-full rounded-[10px] bg-[#00e5a0] py-3 text-sm font-extrabold text-[#03100a] shadow-[0_4px_14px_rgba(0,229,160,0.25)]">
            Analyse My Form Free
          </button>
          <ul>
            {proFeatures.map((f) => (
              <CheckItem key={f} label={f} />
            ))}
          </ul>
        </motion.div>

        {/* ELITE */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.2, ease: "easeOut" }}
          className="rounded-[20px] border border-white/[0.07] bg-[#1a1b1d] p-8 transition-[transform,box-shadow] duration-[250ms] hover:-translate-y-2 hover:shadow-[0_20px_40px_rgba(0,0,0,0.45)]"
        >
          <div className="mb-4 text-[11px] uppercase tracking-[0.8px] text-[#52585f]">Elite</div>
          <Price />
          <p className="mb-6 min-h-10 text-[13px] text-[#52585f]">
            For coaches and serious athletes
          </p>
          <button className="mb-6 w-full rounded-[10px] border border-white/[0.13] bg-transparent py-3 text-sm font-bold text-[#f0f2f6]">
            Go Elite
          </button>
          <ul>
            {eliteFeatures.map((f) => (
              <CheckItem key={f} label={f} />
            ))}
          </ul>
        </motion.div>
      </div>
    </section>
  );
}
