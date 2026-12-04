// Endlos-Modus: zufälliges Ziel aus allen Creatorn. Das heutige Tagesziel und die letzten 20 Ziele fallen weg.
import { RECENT_LIMIT } from "./storage";

// Leere Länderliste = kein Filter.
export const filterPool = <T extends { country: string }>(all: T[], countries: string[]): T[] =>
  countries.length > 0 ? all.filter((c) => countries.includes(c.country)) : all;

// Anzeigename: "DE" -> "Deutschland". "other" ist der Sammelwert für alle übrigen Länder.
export function countryName(code: string): string {
  if (code === "other") return "Sonstige";
  try {
    return new Intl.DisplayNames(["de"], { type: "region" }).of(code) ?? code;
  } catch {
    return code;
  }
}

export function pickEndless<T extends { id: string }>(
  all: T[],
  opts: { today: string; recent: string[] },
  rng: () => number = Math.random,
): T {
  const notToday = all.filter((c) => c.id !== opts.today);
  const fresh = notToday.filter((c) => !opts.recent.includes(c.id));
  // shortcut: bei sehr kleinen Listen (z. B. Länderfilter) entfallen die Sperren, sonst gäbe es kein Ziel mehr
  const pool = fresh.length > 0 ? fresh : notToday.length > 0 ? notToday : all;
  return pool[Math.floor(rng() * pool.length)];
}

export const addRecent = (recent: string[], id: string): string[] => [id, ...recent].slice(0, RECENT_LIMIT);
