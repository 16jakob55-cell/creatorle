// Teilen-Text ohne Namen. Spalten in fester Reihenfolge: Geschlecht, Land, Jahrgang, Plattform, Kategorie, Reichweite.
import type { Cell, Feedback } from "./compare";

const COLUMNS: (keyof Feedback)[] = ["gender", "country", "birthYear", "platform", "categories", "tier"];

const symbol = ({ color, arrow }: Cell): string => {
  if (color === "green") return "🟩";
  if (arrow) return arrow === "up" ? "⬆️" : "⬇️";
  return color === "yellow" ? "🟨" : "⬛";
};

export function buildShare(opts: { puzzle: number | "Endlos"; rows: Feedback[]; won: boolean }): string {
  const score = opts.won ? `${opts.rows.length}/8` : "X/8";
  const head = `CreatorRaten ${opts.puzzle === "Endlos" ? "Endlos" : `#${opts.puzzle}`} ${score}`;
  const grid = opts.rows.map((row) => COLUMNS.map((c) => symbol(row[c])).join(""));
  return [head, ...grid, "creatorraten.de"].join("\n");
}
