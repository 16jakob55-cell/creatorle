import { useState } from "preact/hooks";
import creatorData from "../data/creators.json";
import { compare, type Creator, type Feedback } from "../game/compare";
import { dailyTarget, todayNumber } from "../game/daily";
import {
  emptyStats, loadDaily, loadStats, recordFinish, saveDaily, saveStats,
  type DailyState, type DailyStats,
} from "../game/storage";
import GuessGrid, { type Row } from "./GuessGrid";
import ResultSheet from "./ResultSheet";
import SearchBox from "./SearchBox";
import StatsSheet from "./StatsSheet";

const MAX_GUESSES = 8;
const FLIP_MS = 250;
const creators = creatorData.creators as Creator[];
const byId = new Map(creators.map((c) => [c.id, c]));
const reduceMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

export default function Game() {
  const [number] = useState(() => todayNumber());
  const target = dailyTarget(creators, number);
  const [game, setGame] = useState<DailyState>(() => loadDaily(localStorage, number));
  const [stats, setStats] = useState<DailyStats>(() => loadStats(localStorage));
  const [sheet, setSheet] = useState<null | "result" | "stats">(null);
  const [freshId, setFreshId] = useState<string | null>(null);

  // Unbekannte IDs (entfernte Creator) werden übersprungen.
  const guesses = game.guesses.map((id) => byId.get(id)).filter((c): c is Creator => c !== undefined);
  const feedbacks: Feedback[] = guesses.map((g) => compare(g, target));
  const rows: Row[] = guesses.map((guess, i) => ({ guess, feedback: feedbacks[i] })).reverse();
  const won = game.status === "won";
  const over = game.status !== "playing";

  const pick = (guess: Creator) => {
    const ids = [...game.guesses, guess.id];
    const hit = guess.id === target.id;
    const ended = hit || ids.length >= MAX_GUESSES;
    const next: DailyState = { ...game, guesses: ids, status: ended ? (hit ? "won" : "lost") : "playing" };
    setGame(next);
    saveDaily(localStorage, next);
    setFreshId(guess.id);
    if (ended) {
      const updated = recordFinish(stats, number, hit, ids.length);
      setStats(updated);
      saveStats(localStorage, updated);
      // Ergebnis erst nach dem Umdrehen der Kacheln zeigen
      setTimeout(() => setSheet("result"), reduceMotion() ? 0 : FLIP_MS * 6);
    }
  };

  const resetStats = () => {
    const fresh = emptyStats();
    setStats(fresh);
    saveStats(localStorage, fresh);
  };

  const status = over
    ? won ? "Richtig geraten!" : `Leider nicht – gesucht war ${target.name}.`
    : "";

  return (
    <>
      <header class="top">
        <button class="icon" onClick={() => setSheet("stats")} aria-label="Statistik">📊</button>
        <h1>CreatorRaten</h1>
        <span />
      </header>
      <p class="info">
        Rätsel #{number} · Versuch {guesses.length}/{MAX_GUESSES}
      </p>
      <SearchBox creators={creators} guessedIds={game.guesses} disabled={over} onPick={pick} />
      {over && (
        <p class="status" role="status">
          {status}{" "}
          <button class="link" onClick={() => setSheet("result")}>Ergebnis anzeigen</button>
        </p>
      )}
      <GuessGrid rows={rows} freshId={freshId} />
      {/* Werbeplatz: feste Höhe, damit nichts springt, wenn später Werbung lädt */}
      <div class="ad" aria-hidden="true">Buy me a coffee</div>
      <footer class="foot">Kein offizielles Angebot der Creator oder Plattformen.</footer>

      {sheet === "result" && (
        <ResultSheet number={number} target={target} won={won} rows={feedbacks} onClose={() => setSheet(null)} />
      )}
      {sheet === "stats" && (
        <StatsSheet
          stats={stats}
          number={number}
          todayAttempts={won && stats.lastWin === number ? guesses.length : null}
          onReset={resetStats}
          onClose={() => setSheet(null)}
        />
      )}
    </>
  );
}

