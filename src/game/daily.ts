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
