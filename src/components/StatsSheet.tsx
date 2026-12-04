import { useState } from "preact/hooks";
import type { DailyStats, EndlessStats } from "../game/storage";
import Sheet from "./Sheet";

type Mode = "daily" | "endless";

type Props = {
  mode: Mode; // Reiter, der zuerst offen ist
  daily: DailyStats;
  endless: EndlessStats;
  number: number;
  dailyHighlight: number | null; // heutige Versuche, sonst null
  endlessHighlight: number | null; // Versuche der laufenden Endlos-Runde, sonst null
  currentDaily: number; // angezeigte Tagesserie (siehe currentStreak)
  onReset: (m: Mode) => void;
  onClose: () => void;
};

export default function StatsSheet({ mode, daily, endless, dailyHighlight, endlessHighlight, currentDaily, onReset, onClose }: Props) {
  const [tab, setTab] = useState<Mode>(mode);
  const s = tab === "daily" ? daily : endless;
  const highlight = tab === "daily" ? dailyHighlight : endlessHighlight;
  const current = tab === "daily" ? currentDaily : endless.streak;
  const rate = s.played === 0 ? 0 : Math.round((s.wins / s.played) * 100);
  const max = Math.max(1, ...s.dist);

  return (
    <Sheet title="Statistik" onClose={onClose}>
      <div class="tabs" role="tablist">
        {(["daily", "endless"] as Mode[]).map((m) => (
          <button
            key={m}
            role="tab"
            aria-selected={tab === m}
            class={tab === m ? "tab on" : "tab"}
            onClick={() => setTab(m)}
          >
            {m === "daily" ? "Tagesrätsel" : "Endlos"}
          </button>
        ))}
      </div>
      <dl class="stats">
        <div><dt>Gespielt</dt><dd>{s.played}</dd></div>
        <div><dt>Gewinnrate</dt><dd>{rate} %</dd></div>
        <div><dt>Aktuelle Serie</dt><dd>{current}</dd></div>
        <div><dt>Beste Serie</dt><dd>{s.best}</dd></div>
      </dl>
      <h3>Verteilung der Versuche</h3>
      <ol class="dist">
        {s.dist.map((count, i) => (
          <li key={i} class={highlight === i + 1 ? "today" : ""}>
            <span class="n">{i + 1}</span>
            <span class="bar" style={{ width: `${Math.max(6, (count / max) * 100)}%` }}>{count}</span>
          </li>
        ))}
      </ol>
      <button
        class="btn ghost"
        onClick={() => {
          if (confirm("Statistik wirklich zurücksetzen? Das kann nicht rückgängig gemacht werden.")) onReset(tab);
        }}
      >
        Statistik zurücksetzen
      </button>
    </Sheet>
  );
}
