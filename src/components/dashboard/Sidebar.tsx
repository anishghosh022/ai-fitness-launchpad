import { useState } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import { LayoutDashboard, Dumbbell, BarChart3, Sparkles, TrendingUp, Settings, Menu, X, Zap } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";

const navItems = [
  { label: "Dashboard", icon: LayoutDashboard, to: "/dashboard" },
  { label: "Workouts", icon: Dumbbell, to: "/workouts" },
  { label: "Analytics", icon: BarChart3, to: "/dashboard" },
  { label: "AI Coach", icon: Sparkles, to: "/dashboard" },
  { label: "Progress", icon: TrendingUp, to: "/dashboard" },
  { label: "Settings", icon: Settings, to: "/dashboard" },
];

function NavList({ activeLabel, onClick }: { activeLabel: string; onClick?: () => void }) {
  return (
    <nav className="flex flex-col gap-1 px-3" aria-label="Primary">
      {navItems.map((item) => {
        const Icon = item.icon;
        const active = item.label === activeLabel;
        return (
          <Link
            key={item.label}
            to={item.to}
            onClick={onClick}
            className={cn(
              "group relative flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition-all duration-200",
              active
                ? "bg-[#00D084]/10 text-[#00D084] border-l-2 border-[#00D084]"
                : "text-[#B0B0B0] hover:bg-white/5 hover:text-[#F5F5F5] border-l-2 border-transparent",
            )}
          >
            <Icon className="h-4 w-4" />
            <span>{item.label}</span>
            {active && (
              <span className="absolute inset-0 -z-10 rounded-xl shadow-[0_0_24px_-8px_#00D084]" />
            )}
          </Link>
        );
      })}
    </nav>
  );
}

export default function Sidebar({ activeLabel = "Dashboard" }: { activeLabel?: string }) {
  const [open, setOpen] = useState(false);

  return (
    <>
      {/* Mobile trigger */}
      <button
        onClick={() => setOpen(true)}
        className="fixed top-4 left-4 z-50 md:hidden rounded-lg bg-[#1A1A1A] border border-[#2A2A2A] p-2 text-[#F5F5F5]"
        aria-label="Open menu"
      >
        <Menu className="h-5 w-5" />
      </button>

      {/* Desktop sidebar */}
      <aside className="hidden md:flex fixed inset-y-0 left-0 z-40 w-[280px] flex-col border-r border-[#2A2A2A] bg-[#0D0D0D]">
        <div className="flex items-center gap-2 px-6 py-6 border-b border-[#2A2A2A]">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#00D084]/10 ring-1 ring-[#00D084]/30">
            <Zap className="h-5 w-5 text-[#00D084]" />
          </div>
          <span className="text-lg font-bold tracking-tight text-[#F5F5F5]">FORMAI</span>
        </div>
        <div className="flex-1 py-6">
          <NavList activeLabel={activeLabel} />
        </div>
        <div className="m-4 rounded-2xl border border-[#2A2A2A] bg-[#1A1A1A] p-4">
          <p className="text-xs font-medium text-[#00D084]">PRO PLAN</p>
          <p className="mt-1 text-sm text-[#B0B0B0]">Unlock advanced AI insights</p>
        </div>
      </aside>

      {/* Mobile drawer */}
      <AnimatePresence>
        {open && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setOpen(false)}
              className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm md:hidden"
            />
            <motion.aside
              initial={{ x: -320 }}
              animate={{ x: 0 }}
              exit={{ x: -320 }}
              transition={{ type: "tween", duration: 0.25 }}
              className="fixed inset-y-0 left-0 z-50 w-[280px] flex flex-col border-r border-[#2A2A2A] bg-[#0D0D0D] md:hidden"
            >
              <div className="flex items-center justify-between px-6 py-6 border-b border-[#2A2A2A]">
                <div className="flex items-center gap-2">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#00D084]/10 ring-1 ring-[#00D084]/30">
                    <Zap className="h-5 w-5 text-[#00D084]" />
                  </div>
                  <span className="text-lg font-bold text-[#F5F5F5]">FORMAI</span>
                </div>
                <button onClick={() => setOpen(false)} aria-label="Close menu" className="text-[#B0B0B0]">
                  <X className="h-5 w-5" />
                </button>
              </div>
              <div className="flex-1 py-6">
                <NavList activeLabel={activeLabel} onClick={() => setOpen(false)} />
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}