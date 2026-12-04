import { useState } from "preact/hooks";
import creatorData from "../data/creators.json";
import { compare, type Creator, type Feedback } from "../game/compare";
import { dailyTarget, todayNumber } from "../game/daily";
import GuessGrid, { type Row } from "./GuessGrid";
import SearchBox from "./SearchBox";

const MAX_GUESSES = 8;
const creators = creatorData.creators as Creator[];

export default function Game() {
  const [number] = useState(() => todayNumber());
  const [rows, setRows] = useState<Row[]>([]);
  const target = dailyTarget(creators, number);
  const won = rows.some((r) => r.guess.id === target.id);
  const over = won || rows.length >= MAX_GUESSES;

  const pick = (guess: Creator) => {
    const feedback: Feedback = compare(guess, target);
    setRows((prev) => [{ guess, feedback }, ...prev]);
  };

  return (
    <>
      <header class="top">
        <h1>CreatorRaten</h1>
      </header>
      <p class="info">
        Rätsel #{number} · Versuch {rows.length}/{MAX_GUESSES}
      </p>
      <SearchBox
        creators={creators}
        guessedIds={rows.map((r) => r.guess.id)}
        disabled={over}
        onPick={pick}
      />
      {over && (
        <p class="status" role="status">
          {won ? "Richtig geraten!" : `Leider nicht – gesucht war ${target.name}.`}
        </p>
      )}
      <GuessGrid rows={rows} />
      {/* Werbeplatz: feste Höhe, damit nichts springt, wenn später Werbung lädt */}
      <div class="ad" aria-hidden="true">Buy me a coffee</div>
      <footer class="foot">Kein offizielles Angebot der Creator oder Plattformen.</footer>
    </>
  );
}
