// Spielstand und Statistik im localStorage. Jeder Eintrag trägt v: 1, damit spätere Änderungen alte Stände nicht löschen.
export type DailyState = { v: 1; number: number; guesses: string[]; status: "playing" | "won" | "lost" };
export type DailyStats = {
  v: 1;
  played: number;
  wins: number;
  streak: number;
  best: number;
  lastWin: number | null;
  dist: number[]; // Siege nach Versuchen: Index 0 = 1 Versuch … Index 7 = 8 Versuche
};
type KV = Pick<Storage, "getItem" | "setItem">;

const KEY_STATE = "daily-state";
const KEY_STATS = "daily-stats";

export const emptyStats = (): DailyStats => ({
  v: 1, played: 0, wins: 0, streak: 0, best: 0, lastWin: null, dist: [0, 0, 0, 0, 0, 0, 0, 0],
});

function read<T>(kv: KV, key: string): T | null {
  try {
    const raw = kv.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null; // kaputter Eintrag: wie leer behandeln
  }
}

function write(kv: KV, key: string, value: unknown): void {
  try {
    kv.setItem(key, JSON.stringify(value));
  } catch {
    // Speicher voll oder gesperrt: das Spiel läuft trotzdem weiter
  }
}

// Gehört der Stand nicht zur heutigen Rätselnummer, beginnt ein neues Spiel.
export function loadDaily(kv: KV, number: number): DailyState {
  const s = read<DailyState>(kv, KEY_STATE);
  return s && s.v === 1 && s.number === number
    ? s
    : { v: 1, number, guesses: [], status: "playing" };
}

export const saveDaily = (kv: KV, s: DailyState) => write(kv, KEY_STATE, s);

export function loadStats(kv: KV): DailyStats {
  const s = read<DailyStats>(kv, KEY_STATS);
  return s && s.v === 1 ? s : emptyStats();
}

export const saveStats = (kv: KV, s: DailyStats) => write(kv, KEY_STATS, s);

// Serie: läuft weiter, wenn der letzte Sieg genau eine Rätselnummer zurückliegt.
export function recordFinish(stats: DailyStats, number: number, won: boolean, attempts: number): DailyStats {
  const played = stats.played + 1;
  if (!won) return { ...stats, played, streak: 0 };
  const streak = stats.lastWin === number - 1 ? stats.streak + 1 : 1;
  const dist = [...stats.dist];
  dist[attempts - 1] += 1;
  return {
    ...stats,
    played,
    wins: stats.wins + 1,
    streak,
    best: Math.max(stats.best, streak),
    lastWin: number,
    dist,
  };
}

// Endlos-Modus: eigener Spielstand und eigene Statistik. Keine Tagesserie, nur die Serie der Endlos-Runden.
export const RECENT_LIMIT = 20;
export type EndlessState = { v: 1; target: string; guesses: string[]; status: "playing" | "won" | "lost" };
export type EndlessStats = DailyStats & { recent: string[] }; // recent: letzte Ziele, werden nicht wiederholt
const KEY_ENDLESS_STATE = "endless-state";
const KEY_ENDLESS_STATS = "endless-stats";

export function loadEndless(kv: KV): EndlessState | null {
  const s = read<EndlessState>(kv, KEY_ENDLESS_STATE);
  return s && s.v === 1 ? s : null;
}

export const saveEndless = (kv: KV, s: EndlessState) => write(kv, KEY_ENDLESS_STATE, s);

export function loadEndlessStats(kv: KV): EndlessStats {
  const s = read<EndlessStats>(kv, KEY_ENDLESS_STATS);
  return s && s.v === 1 ? s : { ...emptyStats(), recent: [] };
}

export const saveEndlessStats = (kv: KV, s: EndlessStats) => write(kv, KEY_ENDLESS_STATS, s);

export function recordEndless(stats: EndlessStats, won: boolean, attempts: number): EndlessStats {
  const played = stats.played + 1;
  if (!won) return { ...stats, played, streak: 0 };
  const dist = [...stats.dist];
  dist[attempts - 1] += 1;
  const streak = stats.streak + 1;
  return { ...stats, played, wins: stats.wins + 1, streak, best: Math.max(stats.best, streak), dist };
}

// Angezeigte Serie: heute oder gestern gewonnen, sonst 0.
export function currentStreak(stats: DailyStats, number: number): number {
  return stats.lastWin === number || stats.lastWin === number - 1 ? stats.streak : 0;
}
