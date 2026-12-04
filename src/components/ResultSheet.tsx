import { useEffect, useState } from "preact/hooks";
import type { Creator, Feedback } from "../game/compare";
import { buildShare } from "../game/share";
import { msUntilNextMidnight } from "../game/daily";
import { PLATFORM } from "./labels";
import Sheet from "./Sheet";

const pad = (n: number) => String(n).padStart(2, "0");
export function formatCountdown(ms: number): string {
  const s = Math.max(0, Math.floor(ms / 1000));
  return `${pad(Math.floor(s / 3600))}:${pad(Math.floor((s % 3600) / 60))}:${pad(s % 60)}`;
}

type Props = { number: number; target: Creator; won: boolean; rows: Feedback[]; onClose: () => void };

export default function ResultSheet({ number, target, won, rows, onClose }: Props) {
  const [left, setLeft] = useState(() => msUntilNextMidnight());
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const id = setInterval(() => setLeft(msUntilNextMidnight()), 1000);
    return () => clearInterval(id);
  }, []);

  const text = buildShare({ puzzle: number, rows, won });

  const share = async () => {
    if (navigator.share) {
      try {
        await navigator.share({ text });
        return;
      } catch {
        return; // Teilen abgebrochen
      }
    }
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
    } catch {
      // Zwischenablage nicht erlaubt: kein Hinweis, der Text steht im Fenster nicht
    }
  };

  return (
    <Sheet title={won ? `Geschafft in ${rows.length}/8!` : `Leider nicht – gesucht war ${target.name}`} onClose={onClose}>
      <p class="creator">
        <strong>{target.name}</strong>
        <span class="badge">{PLATFORM[target.platform] ?? target.platform}</span>
        <a href={target.url} target="_blank" rel="noopener noreferrer">Zum Kanal</a>
      </p>
      <button class="btn" onClick={share}>Ergebnis teilen</button>
      <p class="hint">Niemand wird gespoilert: Der Text verrät den Namen nicht.</p>
      {copied && <p class="hint" role="status">Kopiert!</p>}
      <p class="countdown">Nächstes Rätsel in <span>{formatCountdown(left)}</span></p>
      <div class="ad ad-box" aria-hidden="true">Buy me a coffee</div>
    </Sheet>
  );
}
