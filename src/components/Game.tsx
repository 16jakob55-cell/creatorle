import { useEffect, useState } from "preact/hooks";
import creatorData from "../data/creators.json";
import scheduleData from "../data/schedule.json";
import { compare, type Creator, type Feedback } from "../game/compare";
import { dailyTarget, todayNumber } from "../game/daily";
import { addRecent, countryName, filterPool, pickEndless } from "../game/endless";
import { applySettings, loadFilter, loadSettings, saveFilter, saveSettings, type Settings } from "../game/settings";
import {
  currentStreak, emptyStats, loadDaily, loadEndless, loadEndlessStats, loadStats, recordEndless, recordFinish,
  saveDaily, saveEndless, saveEndlessStats, saveStats,
  type DailyStats, type EndlessStats,
} from "../game/storage";
import GuessGrid, { type Row } from "./GuessGrid";
import HelpSheet from "./HelpSheet";
import ResultSheet from "./ResultSheet";
import SettingsSheet from "./SettingsSheet";
import SearchBox from "./SearchBox";
import StatsSheet from "./StatsSheet";

const MAX_GUESSES = 8;
const FLIP_MS = 250;
const creators = creatorData.creators as Creator[];
const byId = new Map(creators.map((c) => [c.id, c]));
const reduceMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

type Mode = "daily" | "endless";
type SheetName = null | "result" | "stats" | "help" | "settings";
type Round = { target: Creator; guesses: string[]; status: "playing" | "won" | "lost" };

// Neue Endlos-Runde: Ziel ziehen (aus `pool`), in den letzten Zielen vermerken und sofort sichern.
function startEndless(stats: EndlessStats, today: Creator, pool: Creator[]): { round: Round; stats: EndlessStats } {
  const target = pickEndless(pool, { today: today.id, recent: stats.recent });
  const next = { ...stats, recent: addRecent(stats.recent, target.id) };
  saveEndlessStats(localStorage, next);
  saveEndless(localStorage, { v: 1, target: target.id, guesses: [], status: "playing" });
  return { round: { target, guesses: [], status: "playing" }, stats: next };
}

// Tagesplan (schedule.json) zuerst; ohne Eintrag fällt die Reihenfolge der Creator ein.
const planned = (scheduleData as { ids: string[] }).ids;
const dailyFor = (n: number): Creator => byId.get(planned[n - 1] ?? "") ?? dailyTarget(creators, n);

export default function Game({ mode }: { mode: Mode }) {
  const endless = mode === "endless";
  const [number] = useState(() => todayNumber());
  const dailyToday = dailyFor(number);
  const [settings, setSettings] = useState<Settings>(() => loadSettings(localStorage));
  useEffect(() => {
    applySettings(document.documentElement, settings);
    saveSettings(localStorage, settings);
  }, [settings]);
  // Länder-Filter gilt nur für den Endlos-Modus; das Tagesrätsel nutzt immer alle Creator.
  const [countries, setCountries] = useState<string[]>(() => loadFilter(localStorage));
  const pool = filterPool(creators, countries);
  const countryCodes = [...new Set(creators.map((c) => c.country))].sort();

  // Alles Laden passiert einmal beim Start, damit eine neue Endlos-Runde nicht die Statistik überschreibt.
  const [start] = useState(() => {
    const stats = loadStats(localStorage);
    const endStats = loadEndlessStats(localStorage);
    if (!endless) {
      const s = loadDaily(localStorage, number);
      return { stats, endStats, round: { target: dailyToday, guesses: s.guesses, status: s.status } as Round };
    }
    const s = loadEndless(localStorage);
    const target = s && byId.get(s.target);
    if (s && target) return { stats, endStats, round: { target, guesses: s.guesses, status: s.status } as Round };
    const fresh = startEndless(endStats, dailyToday, pool);
    return { stats, endStats: fresh.stats, round: fresh.round };
  });

  const [round, setRound] = useState<Round>(start.round);
  const [stats, setStats] = useState<DailyStats>(start.stats);
  const [endStats, setEndStats] = useState<EndlessStats>(start.endStats);
  // Anleitung öffnet sich beim allerersten Besuch von selbst.
  const [sheet, setSheet] = useState<SheetName>(() => (loadSettings(localStorage).helpSeen ? null : "help"));
  const closeSheet = () => {
    if (sheet === "help") setSettings((s) => ({ ...s, helpSeen: true }));
    setSheet(null);
  };
  const [freshId, setFreshId] = useState<string | null>(null);

  // Unbekannte IDs (entfernte Creator) werden übersprungen.
  const guesses = round.guesses.map((id) => byId.get(id)).filter((c): c is Creator => c !== undefined);
  const feedbacks: Feedback[] = guesses.map((g) => compare(g, round.target));
  const rows: Row[] = guesses.map((guess, i) => ({ guess, feedback: feedbacks[i] })).reverse();
  const won = round.status === "won";
  const over = round.status !== "playing";

  const persist = (r: Round) =>
    endless
      ? saveEndless(localStorage, { v: 1, target: r.target.id, guesses: r.guesses, status: r.status })
      : saveDaily(localStorage, { v: 1, number, guesses: r.guesses, status: r.status });

  const pick = (guess: Creator) => {
    const ids = [...round.guesses, guess.id];
    const hit = guess.id === round.target.id;
    const ended = hit || ids.length >= MAX_GUESSES;
    const next: Round = { ...round, guesses: ids, status: ended ? (hit ? "won" : "lost") : "playing" };
    setRound(next);
    persist(next);
    setFreshId(guess.id);
    if (ended) {
      if (endless) {
        const updated = recordEndless(endStats, hit, ids.length);
        setEndStats(updated);
        saveEndlessStats(localStorage, updated);
      } else {
        const updated = recordFinish(stats, number, hit, ids.length);
        setStats(updated);
        saveStats(localStorage, updated);
      }
      // Ergebnis erst nach dem Umdrehen der Kacheln zeigen
      setTimeout(() => setSheet("result"), reduceMotion() || !settings.motion ? 0 : FLIP_MS * 6);
    }
  };

  const nextRound = () => {
    const fresh = startEndless(endStats, dailyToday, pool);
    setEndStats(fresh.stats);
    setRound(fresh.round);
    setFreshId(null);
    setSheet(null);
  };

  // Passt das laufende Ziel nicht mehr zum Filter, startet sofort eine neue Runde (ohne Wertung).
  const changeCountries = (next: string[]) => {
    setCountries(next);
    saveFilter(localStorage, next);
    const nextPool = filterPool(creators, next);
    if (!nextPool.some((c) => c.id === round.target.id)) {
      const fresh = startEndless(endStats, dailyToday, nextPool);
      setEndStats(fresh.stats);
      setRound(fresh.round);
      setFreshId(null);
    }
  };

  const resetAll = () => {
    resetStats("daily");
    resetStats("endless");
    setSheet(null);
  };

  const resetStats = (m: Mode) => {
    if (m === "daily") {
      const fresh = emptyStats();
      setStats(fresh);
      saveStats(localStorage, fresh);
    } else {
      // Die letzten Ziele bleiben, sonst kämen sie nach dem Zurücksetzen wieder.
      const fresh = { ...emptyStats(), recent: endStats.recent };
      setEndStats(fresh);
      saveEndlessStats(localStorage, fresh);
    }
  };

  const status = over
    ? won ? "Richtig geraten!" : `Leider nicht – gesucht war ${round.target.name}.`
    : "";

  return (
    <>
      <header class="top">
        <div class="top-side">
          <button class="icon" onClick={() => setSheet("help")} aria-label="Anleitung">?</button>
          <button class="icon" onClick={() => setSheet("stats")} aria-label="Statistik">📊</button>
        </div>
        <h1>Creatorle</h1>
        <div class="top-side">
          {endless ? (
            <a class="icon" href="/" aria-label="Zum Tagesrätsel">📅</a>
          ) : (
            <a class="icon" href="/endlos" aria-label="Endlos-Modus">∞</a>
          )}
          <button class="icon" onClick={() => setSheet("settings")} aria-label="Einstellungen">⚙</button>
        </div>
      </header>
      {endless && <p class="band">Endlos-Modus{countries.length > 0 && ` · ${countries.map(countryName).join(", ")}`}</p>}
      <p class="info">
        {endless ? "Endlos-Runde" : `Rätsel #${number}`} · Versuch {guesses.length}/{MAX_GUESSES}
      </p>
      <SearchBox creators={creators} guessedIds={round.guesses} disabled={over} onPick={pick} />
      {over && (
        <p class="status" role="status">
          {status}{" "}
          <button class="link" onClick={() => setSheet("result")}>Ergebnis anzeigen</button>
          {endless && (
            <>
              {" "}
              <button class="link" onClick={nextRound}>Nächste Runde</button>
            </>
          )}
        </p>
      )}
      <GuessGrid rows={rows} freshId={freshId} />

      {sheet === "result" && (
        <ResultSheet
          puzzle={endless ? "Endlos" : number}
          target={round.target}
          won={won}
          rows={feedbacks}
          onNext={endless ? nextRound : undefined}
          onClose={closeSheet}
        />
      )}
      {sheet === "stats" && (
        <StatsSheet
          mode={mode}
          daily={stats}
          endless={endStats}
          number={number}
          dailyHighlight={!endless && won ? guesses.length : null}
          endlessHighlight={endless && won ? guesses.length : null}
          currentDaily={currentStreak(stats, number)}
          onReset={resetStats}
          onClose={closeSheet}
        />
      )}
      {sheet === "help" && <HelpSheet onClose={closeSheet} />}
      {sheet === "settings" && (
        <SettingsSheet
          settings={settings}
          onChange={setSettings}
          onResetStats={resetAll}
          onClose={closeSheet}
          countries={endless ? countryCodes : undefined}
          selected={countries}
          onCountries={endless ? changeCountries : undefined}
        />
      )}
    </>
  );
}
