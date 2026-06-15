import { useState, useRef, useEffect, useCallback, useMemo } from "react";
import { useNavigate } from "@tanstack/react-router";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search,
  X,
  LayoutDashboard,
  Dumbbell,
  TrendingUp,
  UserCircle,
  Zap,
  Clock,
  Target,
  ChevronRight,
  History,
} from "lucide-react";
import { cn } from "@/lib/utils";

// ── Static search data ────────────────────────────────────────────────────────

interface SearchResult {
  id: string;
  label: string;
  description?: string;
  category: "Pages" | "Exercises" | "Quick Actions";
  icon: React.ElementType;
  iconColor: string;
  to?: string;
  action?: () => void;
  keywords: string[];
}

const EXERCISES: SearchResult[] = [
  {
    id: "squats",
    label: "Squats",
    description: "Lower body · Beginner · AI tracked",
    category: "Exercises",
    icon: Dumbbell,
    iconColor: "text-[#00D084]",
    to: "/ai-workout?exercise=squats",
    keywords: ["squats", "legs", "quads", "lower body", "beginner"],
  },
  {
    id: "pushups",
    label: "Push-ups",
    description: "Upper body · Beginner · AI tracked",
    category: "Exercises",
    icon: Dumbbell,
    iconColor: "text-[#00D084]",
    to: "/ai-workout?exercise=pushups",
    keywords: ["pushups", "push-ups", "chest", "upper body", "arms"],
  },
  {
    id: "lunges",
    label: "Lunges",
    description: "Lower body · Beginner · AI tracked",
    category: "Exercises",
    icon: Dumbbell,
    iconColor: "text-[#00D084]",
    to: "/ai-workout?exercise=lunges",
    keywords: ["lunges", "legs", "glutes", "lower body"],
  },
  {
    id: "plank",
    label: "Plank",
    description: "Core · Intermediate · AI tracked",
    category: "Exercises",
    icon: Dumbbell,
    iconColor: "text-[#00D084]",
    to: "/ai-workout?exercise=plank",
    keywords: ["plank", "core", "abs", "stability"],
  },
  {
    id: "situps",
    label: "Sit-ups",
    description: "Core · Beginner · AI tracked",
    category: "Exercises",
    icon: Dumbbell,
    iconColor: "text-[#00D084]",
    to: "/ai-workout?exercise=situps",
    keywords: ["situps", "sit-ups", "abs", "core", "crunch"],
  },
  {
    id: "burpees",
    label: "Burpees",
    description: "Full body · Advanced · AI tracked",
    category: "Exercises",
    icon: Dumbbell,
    iconColor: "text-[#00D084]",
    to: "/ai-workout?exercise=burpees",
    keywords: ["burpees", "full body", "cardio", "advanced", "hiit"],
  },
];

const PAGES: SearchResult[] = [
  {
    id: "dashboard",
    label: "Dashboard",
    description: "Your fitness overview",
    category: "Pages",
    icon: LayoutDashboard,
    iconColor: "text-blue-400",
    to: "/dashboard",
    keywords: ["dashboard", "home", "overview", "stats"],
  },
  {
    id: "workouts",
    label: "Workouts",
    description: "Browse workout library",
    category: "Pages",
    icon: Dumbbell,
    iconColor: "text-purple-400",
    to: "/workouts",
    keywords: ["workouts", "library", "exercises", "browse"],
  },
  {
    id: "progress",
    label: "Progress & Analytics",
    description: "Streaks, records, and insights",
    category: "Pages",
    icon: TrendingUp,
    iconColor: "text-amber-400",
    to: "/progress",
    keywords: ["progress", "analytics", "streaks", "records", "insights"],
  },
  {
    id: "profile",
    label: "Fitness Profile",
    description: "Goals, level, and preferences",
    category: "Pages",
    icon: UserCircle,
    iconColor: "text-pink-400",
    to: "/fitness-profile",
    keywords: ["profile", "fitness profile", "goals", "preferences", "settings"],
  },
  {
    id: "ai-workout",
    label: "AI Workout",
    description: "Live webcam rep counter",
    category: "Pages",
    icon: Zap,
    iconColor: "text-[#00D084]",
    to: "/ai-workout",
    keywords: ["ai workout", "webcam", "live", "rep counter", "pose", "camera"],
  },
];

const QUICK_ACTIONS: SearchResult[] = [
  {
    id: "start-squats",
    label: "Start Squats",
    description: "Open AI workout with squats",
    category: "Quick Actions",
    icon: Target,
    iconColor: "text-[#00D084]",
    to: "/ai-workout?exercise=squats",
    keywords: ["start squats", "do squats", "squat workout"],
  },
  {
    id: "start-pushups",
    label: "Start Push-ups",
    description: "Open AI workout with push-ups",
    category: "Quick Actions",
    icon: Target,
    iconColor: "text-[#00D084]",
    to: "/ai-workout?exercise=pushups",
    keywords: ["start pushups", "do pushups", "push-up workout"],
  },
  {
    id: "view-analytics",
    label: "View Analytics",
    description: "Open Progress & Analytics page",
    category: "Quick Actions",
    icon: TrendingUp,
    iconColor: "text-amber-400",
    to: "/progress",
    keywords: ["analytics", "data", "view analytics", "stats"],
  },
  {
    id: "open-ai-workout",
    label: "Open AI Workout",
    description: "Start a live AI-powered session",
    category: "Quick Actions",
    icon: Zap,
    iconColor: "text-[#00D084]",
    to: "/ai-workout",
    keywords: ["ai workout", "open ai", "start workout", "live session"],
  },
];

const ALL_RESULTS = [...PAGES, ...EXERCISES, ...QUICK_ACTIONS];

const RECENT_KEY = "formai_recent_searches";

function getRecent(): string[] {
  try {
    return JSON.parse(localStorage.getItem(RECENT_KEY) ?? "[]").slice(0, 5);
  } catch {
    return [];
  }
}

function saveRecent(term: string) {
  try {
    const prev = getRecent().filter((t) => t !== term);
    localStorage.setItem(RECENT_KEY, JSON.stringify([term, ...prev].slice(0, 5)));
  } catch {
    // ignore
  }
}

function removeRecent(term: string) {
  try {
    const filtered = getRecent().filter((t) => t !== term);
    localStorage.setItem(RECENT_KEY, JSON.stringify(filtered));
  } catch {
    // ignore
  }
}

function highlight(text: string, query: string): React.ReactNode {
  if (!query.trim()) return text;
  const idx = text.toLowerCase().indexOf(query.toLowerCase());
  if (idx === -1) return text;
  return (
    <>
      {text.slice(0, idx)}
      <mark className="bg-[#00D084]/25 text-[#00D084] rounded-sm px-0.5 not-italic font-semibold">
        {text.slice(idx, idx + query.length)}
      </mark>
      {text.slice(idx + query.length)}
    </>
  );
}

// ── Component ─────────────────────────────────────────────────────────────────

export default function SearchBar() {
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [activeIdx, setActiveIdx] = useState(-1);
  const [recent, setRecent] = useState<string[]>([]);

  const inputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Debounced results
  const [debouncedQuery, setDebouncedQuery] = useState("");
  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => setDebouncedQuery(query), 120);
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [query]);

  const results = useMemo<SearchResult[]>(() => {
    const q = debouncedQuery.trim().toLowerCase();
    if (!q) return [];
    return ALL_RESULTS.filter(
      (r) =>
        r.label.toLowerCase().includes(q) ||
        r.keywords.some((k) => k.includes(q)) ||
        (r.description?.toLowerCase().includes(q) ?? false),
    ).slice(0, 8);
  }, [debouncedQuery]);

  // Group results by category
  const grouped = useMemo(() => {
    const map = new Map<string, SearchResult[]>();
    for (const r of results) {
      if (!map.has(r.category)) map.set(r.category, []);
      map.get(r.category)!.push(r);
    }
    return map;
  }, [results]);

  // Flat list for keyboard nav
  const flatList = useMemo(() => results, [results]);

  const openDropdown = useCallback(() => {
    setRecent(getRecent());
    setOpen(true);
    setActiveIdx(-1);
  }, []);

  const closeDropdown = useCallback(() => {
    setOpen(false);
    setActiveIdx(-1);
  }, []);

  const handleSelect = useCallback(
    (item: SearchResult) => {
      saveRecent(item.label);
      setQuery("");
      setDebouncedQuery("");
      closeDropdown();
      if (item.to) {
        navigate({ to: item.to as "/" });
      } else if (item.action) {
        item.action();
      }
    },
    [navigate, closeDropdown],
  );

  const handleRecentSelect = useCallback((term: string) => {
    setQuery(term);
    inputRef.current?.focus();
  }, []);

  const handleDeleteRecent = useCallback((term: string, e: React.MouseEvent) => {
    e.stopPropagation();
    removeRecent(term);
    setRecent(getRecent());
  }, []);

  // Click outside
  useEffect(() => {
    function onPointerDown(e: PointerEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        closeDropdown();
      }
    }
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [closeDropdown]);

  // Keyboard navigation
  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLInputElement>) => {
      if (!open) return;
      if (e.key === "Escape") {
        closeDropdown();
        inputRef.current?.blur();
        return;
      }
      if (flatList.length === 0) return;
      if (e.key === "ArrowDown") {
        e.preventDefault();
        setActiveIdx((i) => (i < flatList.length - 1 ? i + 1 : 0));
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setActiveIdx((i) => (i > 0 ? i - 1 : flatList.length - 1));
      } else if (e.key === "Enter" && activeIdx >= 0) {
        e.preventDefault();
        handleSelect(flatList[activeIdx]);
      }
    },
    [open, flatList, activeIdx, closeDropdown, handleSelect],
  );

  // Scroll active item into view
  useEffect(() => {
    if (activeIdx >= 0 && listRef.current) {
      const el = listRef.current.querySelector(`[data-idx="${activeIdx}"]`) as HTMLElement | null;
      el?.scrollIntoView({ block: "nearest" });
    }
  }, [activeIdx]);

  const showRecent = open && !query.trim() && recent.length > 0;
  const showResults = open && query.trim().length > 0;
  const showEmpty = showResults && results.length === 0;
  const showDropdown = open && (showRecent || showResults);

  return (
    <div ref={containerRef} className="relative flex-1 max-w-md ml-12 md:ml-0">
      <div
        className={cn(
          "relative transition-all duration-200",
          open && "ring-1 ring-[#00D084]/40 rounded-xl shadow-[0_0_20px_-8px_rgba(0,208,132,0.3)]",
        )}
      >
        <Search
          className={cn(
            "absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 transition-colors",
            open ? "text-[#00D084]" : "text-[#B0B0B0]",
          )}
        />
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={openDropdown}
          onKeyDown={handleKeyDown}
          placeholder="Search workouts, pages, insights..."
          aria-label="Search"
          aria-expanded={open}
          aria-autocomplete="list"
          autoComplete="off"
          className={cn(
            "w-full pl-9 pr-9 py-2.5 rounded-xl text-sm bg-[#0D0D0D] border border-[#2A2A2A] text-[#F5F5F5]",
            "placeholder:text-[#B0B0B0]/60 outline-none transition-all duration-200",
            "focus:border-[#00D084]/40 focus:bg-[#0D0D0D]",
          )}
        />
        {query && (
          <button
            onClick={() => {
              setQuery("");
              setDebouncedQuery("");
              inputRef.current?.focus();
            }}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-[#B0B0B0] hover:text-[#F5F5F5] transition-colors"
            aria-label="Clear search"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      <AnimatePresence>
        {showDropdown && (
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ duration: 0.15, ease: "easeOut" }}
            className="absolute top-[calc(100%+8px)] left-0 right-0 z-50 rounded-2xl border border-[#2A2A2A] bg-[#0D0D0D]/98 backdrop-blur-xl shadow-2xl overflow-hidden"
            style={{ maxHeight: 440 }}
          >
            <div ref={listRef} className="overflow-y-auto" style={{ maxHeight: 440 }}>
              {/* Recent searches */}
              {showRecent && !showResults && (
                <div className="p-3">
                  <p className="text-[10px] font-semibold text-[#B0B0B0] uppercase tracking-widest px-2 mb-2 flex items-center gap-1.5">
                    <History className="h-3 w-3" />
                    Recent
                  </p>
                  {recent.map((term) => (
                    <button
                      key={term}
                      onClick={() => handleRecentSelect(term)}
                      className="group flex items-center justify-between w-full px-3 py-2 rounded-lg text-sm text-[#B0B0B0] hover:bg-white/5 hover:text-[#F5F5F5] transition-colors"
                    >
                      <span className="flex items-center gap-2.5">
                        <History className="h-3.5 w-3.5 shrink-0 opacity-50" />
                        {term}
                      </span>
                      <button
                        onClick={(e) => handleDeleteRecent(term, e)}
                        className="opacity-0 group-hover:opacity-100 text-[#B0B0B0] hover:text-red-400 transition-all"
                        aria-label={`Remove ${term} from recent`}
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </button>
                  ))}
                </div>
              )}

              {/* Search results */}
              {showResults && !showEmpty && (
                <div className="p-3 space-y-4">
                  {Array.from(grouped.entries()).map(([category, items]) => {
                    return (
                      <div key={category}>
                        <p className="text-[10px] font-semibold text-[#B0B0B0] uppercase tracking-widest px-2 mb-2">
                          {category}
                        </p>
                        <div className="space-y-0.5">
                          {items.map((item) => {
                            const globalIdx = flatList.indexOf(item);
                            const isActive = globalIdx === activeIdx;
                            const Icon = item.icon;
                            return (
                              <button
                                key={item.id}
                                data-idx={globalIdx}
                                onClick={() => handleSelect(item)}
                                onMouseEnter={() => setActiveIdx(globalIdx)}
                                className={cn(
                                  "flex items-center gap-3 w-full px-3 py-2.5 rounded-xl text-left transition-all duration-100",
                                  isActive
                                    ? "bg-[#00D084]/10 text-[#F5F5F5]"
                                    : "hover:bg-white/5 text-[#B0B0B0]",
                                )}
                              >
                                <div
                                  className={cn(
                                    "flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition-colors",
                                    isActive ? "bg-[#00D084]/15" : "bg-[#1E1E1E]",
                                  )}
                                >
                                  <Icon className={cn("h-4 w-4", item.iconColor)} />
                                </div>
                                <div className="min-w-0 flex-1">
                                  <p
                                    className={cn(
                                      "text-sm font-medium truncate",
                                      isActive ? "text-[#F5F5F5]" : "text-[#E0E0E0]",
                                    )}
                                  >
                                    {highlight(item.label, debouncedQuery)}
                                  </p>
                                  {item.description && (
                                    <p className="text-xs text-[#B0B0B0] truncate mt-0.5">
                                      {item.description}
                                    </p>
                                  )}
                                </div>
                                <ChevronRight
                                  className={cn(
                                    "h-3.5 w-3.5 shrink-0 transition-opacity",
                                    isActive ? "opacity-100 text-[#00D084]" : "opacity-0",
                                  )}
                                />
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Empty state */}
              {showEmpty && (
                <div className="py-10 flex flex-col items-center gap-3 text-center">
                  <Search className="h-8 w-8 text-[#2A2A2A]" />
                  <div>
                    <p className="text-sm font-medium text-[#F5F5F5]">No results found</p>
                    <p className="text-xs text-[#B0B0B0] mt-0.5">
                      Try &ldquo;{debouncedQuery}&rdquo; in a different way
                    </p>
                  </div>
                </div>
              )}

              {/* Footer keyboard hint */}
              {showResults && !showEmpty && (
                <div className="border-t border-[#2A2A2A] px-4 py-2.5 flex items-center gap-4">
                  <span className="text-[10px] text-[#B0B0B0] flex items-center gap-1">
                    <kbd className="px-1.5 py-0.5 rounded bg-[#1E1E1E] border border-[#2A2A2A] font-mono text-[9px]">
                      ↑↓
                    </kbd>
                    navigate
                  </span>
                  <span className="text-[10px] text-[#B0B0B0] flex items-center gap-1">
                    <kbd className="px-1.5 py-0.5 rounded bg-[#1E1E1E] border border-[#2A2A2A] font-mono text-[9px]">
                      ↵
                    </kbd>
                    select
                  </span>
                  <span className="text-[10px] text-[#B0B0B0] flex items-center gap-1">
                    <kbd className="px-1.5 py-0.5 rounded bg-[#1E1E1E] border border-[#2A2A2A] font-mono text-[9px]">
                      Esc
                    </kbd>
                    close
                  </span>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
