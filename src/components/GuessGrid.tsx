import type { Cell, Creator, Feedback } from "../game/compare";
import { GENDER, PLATFORM, TIER } from "./labels";

export type Row = { guess: Creator; feedback: Feedback };

const COLS: { key: keyof Feedback; label: string }[] = [
  { key: "gender", label: "Geschlecht" },
  { key: "country", label: "Land" },
  { key: "birthYear", label: "Jahrgang" },
  { key: "platform", label: "Plattform" },
  { key: "categories", label: "Kategorie" },
  { key: "tier", label: "Reichweite" },
];

const SYMBOL = { green: "✓", yellow: "≈", gray: "✕" };
const ARROW = { up: "↑", down: "↓" };
const COLOR_WORD = { green: "richtig", yellow: "teilweise", gray: "falsch" };

function valueOf(key: keyof Feedback, c: Creator): string {
  switch (key) {
    case "gender": return GENDER[c.gender] ?? c.gender;
    case "country": return c.country;
    case "birthYear": return c.birthYear === null ? "–" : String(c.birthYear);
    case "platform": return PLATFORM[c.platform] ?? c.platform;
    case "categories": return c.categories.join(" · ");
    case "tier": return TIER[c.tier];
  }
}

// Pfeil zeigt die Richtung des gesuchten Wertes; Symbol ist für Farbenblinde zusätzlich da.
function Tile({ cell, text, label }: { cell: Cell; text: string; label: string }) {
  const mark = cell.arrow ? ARROW[cell.arrow] : SYMBOL[cell.color];
  const hint = cell.arrow ? `gesuchter Wert ist ${cell.arrow === "up" ? "höher" : "niedriger"}` : COLOR_WORD[cell.color];
  return (
    <div class={`tile ${cell.color}`} role="img" aria-label={`${label} ${text}: ${COLOR_WORD[cell.color]}, ${hint}`}>
      <span class="val" aria-hidden="true">{text}</span>
      <span class="mark" aria-hidden="true">{mark}</span>
    </div>
  );
}

// freshId: Zeile, die gerade geraten wurde. Ihre Kacheln drehen sich nacheinander um.
export default function GuessGrid({ rows, freshId }: { rows: Row[]; freshId: string | null }) {
  return (
    <div class="grid">
      <div class="cols" aria-hidden="true">
        {COLS.map((c) => <span key={c.key}>{c.label}</span>)}
      </div>
      <ol class="rows">
        {rows.map(({ guess, feedback }) => (
          <li class="row" key={guess.id}>
            <div class="name">{guess.name}</div>
            <div class={`tiles${guess.id === freshId ? " flip" : ""}`}>
              {COLS.map((c, i) => (
                <div key={c.key} style={{ "--i": String(i) }}>
                  <Tile cell={feedback[c.key]} text={valueOf(c.key, guess)} label={c.label} />
                </div>
              ))}
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
