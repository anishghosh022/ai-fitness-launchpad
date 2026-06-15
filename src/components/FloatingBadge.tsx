import { motion } from "framer-motion";
import type { LucideIcon } from "lucide-react";

interface FloatingBadgeProps {
  icon: LucideIcon;
  label: string;
  value?: string;
  pulse?: boolean;
  className?: string;
  floatDelay?: number;
  floatDuration?: number;
  floatDistance?: number;
}

/**
 * Small floating stat/status pill used to surround product screenshots
 * (e.g. "93% Form Accuracy", "AI Coach Active") across the marketing site.
 */
export default function FloatingBadge({
  icon: Icon,
  label,
  value,
  pulse = false,
  className = "",
  floatDelay = 0,
  floatDuration = 4,
  floatDistance = 8,
}: FloatingBadgeProps) {
  return (
    <motion.div
      aria-hidden
      initial={{ opacity: 0, scale: 0.9 }}
      whileInView={{ opacity: 1, scale: 1 }}
      viewport={{ once: true }}
      animate={{ y: [0, -floatDistance, 0] }}
      transition={{
        y: { duration: floatDuration, repeat: Infinity, ease: "easeInOut", delay: floatDelay },
        opacity: { duration: 0.5, delay: floatDelay },
        scale: { duration: 0.5, delay: floatDelay },
      }}
      className={`absolute z-30 flex items-center gap-3 rounded-3xl border border-white/[0.1] bg-white/[0.06] backdrop-blur-xl px-4 py-3 shadow-[0_8px_30px_rgba(0,0,0,0.5)] ${className}`}
    >
      <div className="relative w-9 h-9 shrink-0 rounded-xl bg-[#00F5A0]/15 flex items-center justify-center">
        <Icon size={16} className="text-[#00F5A0]" />
        {pulse && (
          <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-[#00F5A0] animate-pulse ring-2 ring-[#0A0A0A]" />
        )}
      </div>
      <div className="text-left">
        {value && (
          <div className="text-sm font-bold text-[#F5F5F5] leading-tight whitespace-nowrap">
            {value}
          </div>
        )}
        <div className="text-xs text-[#B0B0B0] whitespace-nowrap leading-tight">{label}</div>
      </div>
    </motion.div>
  );
}
