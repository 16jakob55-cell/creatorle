import type { DailyStats } from "../game/storage";
import { currentStreak } from "../game/storage";
import Sheet from "./Sheet";

type Props = {
  stats: DailyStats;
  number: number;
  todayAttempts: number | null; // Versuche des heutigen Siegs, sonst null
  onReset: () => void;
  onClose: () => void;
};

export default function StatsSheet({ stats, number, todayAttempts, onReset, onClose }: Props) {
  const rate = stats.played === 0 ? 0 : Math.round((stats.wins / stats.played) * 100);
  const max = Math.max(1, ...stats.dist);
  const highlight = todayAttempts;

  return (
    <Sheet title="Statistik" onClose={onClose}>
      <dl class="stats">
        <div><dt>Gespielt</dt><dd>{stats.played}</dd></div>
        <div><dt>Gewinnrate</dt><dd>{rate} %</dd></div>
        <div><dt>Aktuelle Serie</dt><dd>{currentStreak(stats, number)}</dd></div>
        <div><dt>Beste Serie</dt><dd>{stats.best}</dd></div>
      </dl>
      <h3>Verteilung der Versuche</h3>
      <ol class="dist">
        {stats.dist.map((count, i) => (
          <li key={i} class={highlight === i + 1 ? "today" : ""}>
            <span class="n">{i + 1}</span>
            <span class="bar" style={{ width: `${Math.max(6, (count / max) * 100)}%` }}>{count}</span>
          </li>
        ))}
      </ol>
      <button
        class="btn ghost"
        onClick={() => {
          if (confirm("Statistik wirklich zurücksetzen? Das kann nicht rückgängig gemacht werden.")) onReset();
        }}
      >
        Statistik zurücksetzen
      </button>
    </Sheet>
  );
}
