// Endlos-Modus: zufälliges Ziel aus allen Creatorn. Das heutige Tagesziel und die letzten 20 Ziele fallen weg.
import { RECENT_LIMIT } from "./storage";

export function pickEndless<T extends { id: string }>(
  all: T[],
  opts: { today: string; recent: string[] },
  rng: () => number = Math.random,
): T {
  const notToday = all.filter((c) => c.id !== opts.today);
  const fresh = notToday.filter((c) => !opts.recent.includes(c.id));
  // shortcut: bei sehr kleinen Listen entfällt die Wiederhol-Sperre, sonst gäbe es kein Ziel mehr
  const pool = fresh.length > 0 ? fresh : notToday;
  return pool[Math.floor(rng() * pool.length)];
}

export const addRecent = (recent: string[], id: string): string[] => [id, ...recent].slice(0, RECENT_LIMIT);
