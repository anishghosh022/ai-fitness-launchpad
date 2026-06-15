import { useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  LayoutDashboard,
  Dumbbell,
  TrendingUp,
  Menu,
  X,
  Zap,
  LogOut,
  UserCircle,
  Home,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import { useAuth } from "@/lib/auth/AuthProvider";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

const navItems = [
  { label: "Home", icon: Home, to: "/" },
  { label: "Dashboard", icon: LayoutDashboard, to: "/dashboard" },
  { label: "Workouts", icon: Dumbbell, to: "/workouts" },
  { label: "Progress", icon: TrendingUp, to: "/progress" },
  { label: "Profile", icon: UserCircle, to: "/fitness-profile" },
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

function getInitials(name: string | null | undefined): string {
  if (!name) return "?";
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

export default function Sidebar({ activeLabel = "Dashboard" }: { activeLabel?: string }) {
  const [open, setOpen] = useState(false);
  const { user, profile, signOut } = useAuth();

  const displayName = profile?.full_name ?? user?.user_metadata?.full_name ?? user?.email ?? "You";
  const plan = profile?.plan ?? "free";
  const initials = getInitials(profile?.full_name ?? user?.user_metadata?.full_name);
  const avatarUrl = profile?.avatar_url ?? user?.user_metadata?.avatar_url ?? null;

  const LogoSection = () => (
    <div className="flex items-center gap-2">
      <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#00D084]/10 ring-1 ring-[#00D084]/30">
        <Zap className="h-5 w-5 text-[#00D084]" />
      </div>
      <span className="text-lg font-bold tracking-tight text-[#F5F5F5]">FORMAI</span>
    </div>
  );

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
        <div className="px-6 py-6 border-b border-[#2A2A2A]">
          <Link
            to="/"
            className="inline-flex transition-all duration-200 hover:scale-[1.02] hover:drop-shadow-[0_0_12px_rgba(0,208,132,0.4)] cursor-pointer"
            aria-label="Go to homepage"
          >
            <LogoSection />
          </Link>
        </div>
        <div className="flex-1 py-6">
          <NavList activeLabel={activeLabel} />
        </div>
        <div className="m-4 rounded-2xl border border-[#2A2A2A] bg-[#1A1A1A] p-3 space-y-3">
          <div className="flex items-center gap-3">
            <Avatar className="h-8 w-8 shrink-0">
              {avatarUrl && <AvatarImage src={avatarUrl} alt={displayName} />}
              <AvatarFallback className="bg-[#00D084]/10 text-[#00D084] text-xs font-semibold">
                {initials}
              </AvatarFallback>
            </Avatar>
            <div className="min-w-0">
              <p className="text-sm font-medium text-[#F5F5F5] truncate">{displayName}</p>
              <p className="text-xs text-[#00D084] uppercase tracking-wide">{plan} plan</p>
            </div>
          </div>
          <button
            onClick={signOut}
            className="flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-xs text-[#B0B0B0] hover:text-red-400 hover:bg-red-500/10 transition-colors"
          >
            <LogOut className="h-3.5 w-3.5" />
            Sign out
          </button>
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
                <Link
                  to="/"
                  onClick={() => setOpen(false)}
                  className="inline-flex transition-all duration-200 hover:scale-[1.02] hover:drop-shadow-[0_0_12px_rgba(0,208,132,0.4)] cursor-pointer"
                  aria-label="Go to homepage"
                >
                  <div className="flex items-center gap-2">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#00D084]/10 ring-1 ring-[#00D084]/30">
                      <Zap className="h-5 w-5 text-[#00D084]" />
                    </div>
                    <span className="text-lg font-bold text-[#F5F5F5]">FORMAI</span>
                  </div>
                </Link>
                <button
                  onClick={() => setOpen(false)}
                  aria-label="Close menu"
                  className="text-[#B0B0B0]"
                >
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
