// Rätselnummer nach Berliner Kalenderdatum. Startdatum: Rätsel #1.
// shortcut: Startdatum ist Platzhalter, vor Launch festlegen (plan: "Startdatum gesetzt").
export const START_DATE = "2026-12-04";

// Kalenderdatum YYYY-MM-DD in Europe/Berlin, unabhängig von der Zeitzone des Geräts.
export function berlinDate(now: Date = new Date()): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Europe/Berlin",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(now);
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "";
  return `${get("year")}-${get("month")}-${get("day")}`;
}

// Tage zwischen zwei Kalenderdaten. UTC-Rechnung, daher keine Fehler bei Sommer-/Winterzeit.
export function puzzleNumber(date: string, start: string = START_DATE): number {
  const ms = (d: string) => {
    const [y, m, day] = d.split("-").map(Number);
    return Date.UTC(y, m - 1, day);
  };
  return Math.round((ms(date) - ms(start)) / 86_400_000) + 1;
}

export const todayNumber = (now?: Date) => puzzleNumber(berlinDate(now));

// Wanduhrzeit in Berlin als UTC-ms gelesen; Differenz dazu ist der Berlin-Offset.
function berlinWall(t: number): number {
  const p = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Europe/Berlin",
    year: "numeric", month: "2-digit", day: "2-digit",
    hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23",
  }).formatToParts(new Date(t));
  const g = (type: string) => Number(p.find((x) => x.type === type)?.value);
  return Date.UTC(g("year"), g("month") - 1, g("day"), g("hour"), g("minute"), g("second"));
}
const offsetAt = (t: number) => berlinWall(t) - Math.floor(t / 1000) * 1000;

// Millisekunden bis 00:00 Berlin, auch an Tagen mit Zeitumstellung (23 oder 25 Stunden).
export function msUntilNextMidnight(now: number = Date.now()): number {
  const wall = berlinWall(now);
  const d = new Date(wall);
  const midnightWall = Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() + 1);
  const t = midnightWall - offsetAt(midnightWall - offsetAt(midnightWall));
  return t - Math.floor(now / 1000) * 1000;
}

// shortcut: Tagesziel ist die Reihenfolge der tagesgeeigneten Creator, der Plan kommt mit schedule.json in AP7.
export function dailyTarget<T extends { dailyEligible?: boolean }>(creators: T[], number: number): T {
  const eligible = creators.filter((c) => c.dailyEligible !== false);
  return eligible[(number - 1) % eligible.length];
}
