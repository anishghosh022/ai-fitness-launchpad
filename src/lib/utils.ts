import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Formats a UTC ISO timestamp as a human-readable workout date.
 * Uses local calendar midnight comparison to avoid timezone edge cases
 * (e.g. a workout at 11:55 PM local time correctly shows "Yesterday" at midnight).
 * @param showTime - append "at 3:45 PM" for Today/Yesterday
 */
export function formatWorkoutDate(iso: string | null | undefined, showTime = false): string {
  if (!iso) return "—";
  const d = new Date(iso);

  const todayMidnight = new Date();
  todayMidnight.setHours(0, 0, 0, 0);
  const workoutMidnight = new Date(d);
  workoutMidnight.setHours(0, 0, 0, 0);
  const diffDays = Math.round(
    (todayMidnight.getTime() - workoutMidnight.getTime()) / 86_400_000,
  );

  const timeStr = showTime
    ? d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", hour12: true })
    : null;

  let datePart: string;
  if (diffDays === 0) datePart = "Today";
  else if (diffDays === 1) datePart = "Yesterday";
  else if (diffDays < 7) datePart = `${diffDays} days ago`;
  else
    datePart = d.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: diffDays > 365 ? "numeric" : undefined,
    });

  return timeStr ? `${datePart} at ${timeStr}` : datePart;
}

/** Returns a rolling 7-day range string, e.g. "Jun 2 – Jun 8" */
export function getLast7DaysRange(): string {
  const today = new Date();
  const start = new Date(today);
  start.setDate(today.getDate() - 6);
  const opts: Intl.DateTimeFormatOptions = { month: "short", day: "numeric" };
  return `${start.toLocaleDateString("en-US", opts)} – ${today.toLocaleDateString("en-US", opts)}`;
}
