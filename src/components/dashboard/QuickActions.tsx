import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Link } from "@tanstack/react-router";
import { Play, Sparkles, BarChart3, TrendingUp } from "lucide-react";

const actions = [
  { label: "Start Workout", icon: Play, primary: true, to: "/workouts" },
  { label: "AI Coach", icon: Sparkles, primary: true, to: "/dashboard" },
  { label: "View Analytics", icon: BarChart3, primary: false, to: "/dashboard" },
  { label: "Track Progress", icon: TrendingUp, primary: false, to: "/dashboard" },
];

export default function QuickActions() {
  return (
    <motion.section
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5 }}
      aria-label="Quick actions"
    >
      <h2 className="text-lg font-semibold text-[#F5F5F5] mb-4">Quick Actions</h2>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {actions.map((a) => {
          const Icon = a.icon;
          return (
            <Button
              key={a.label}
              asChild
              className={
                a.primary
                  ? "h-12 bg-[#00D084] text-[#0D0D0D] hover:bg-[#00D084]/90 font-semibold shadow-[0_0_24px_-8px_#00D084]"
                  : "h-12 bg-transparent border border-[#2A2A2A] text-[#F5F5F5] hover:bg-[#00D084]/10 hover:border-[#00D084]/40 hover:text-[#00D084]"
              }
            >
              <Link to={a.to}>
                <Icon className="h-4 w-4" />
                {a.label}
              </Link>
            </Button>
          );
        })}
      </div>
    </motion.section>
  );
}