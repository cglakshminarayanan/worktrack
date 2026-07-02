export type HalfWindowState = "pending" | "open" | "expired";

/** Builds a Date for today at the given "HH:MM" or "HH:MM:SS" time string. */
export function todayAt(timeStr: string): Date {
  const [h, m] = timeStr.split(":").map(Number);
  const d = new Date();
  d.setHours(h, m, 0, 0);
  return d;
}

export function getHalfWindowState(cutoff: string, windowMinutes: number, now: Date): HalfWindowState {
  const cutoffTime = todayAt(cutoff);
  const windowEnd = new Date(cutoffTime.getTime() + windowMinutes * 60_000);
  if (now < cutoffTime) return "pending";
  if (now <= windowEnd) return "open";
  return "expired";
}

export function formatTime(timeStr: string): string {
  const d = todayAt(timeStr);
  return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}
