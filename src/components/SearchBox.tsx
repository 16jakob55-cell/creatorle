import { useState } from "preact/hooks";
import type { JSX } from "preact";
import type { Creator } from "../game/compare";
import { searchCreators } from "../game/search";
import { PLATFORM } from "./labels";

type Props = { creators: Creator[]; guessedIds: string[]; disabled: boolean; onPick: (c: Creator) => void };

export default function SearchBox({ creators, guessedIds, disabled, onPick }: Props) {
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const options = disabled ? [] : searchCreators(creators, query, guessedIds);
  const open = options.length > 0;
  const current = Math.min(active, options.length - 1);

  const pick = (c: Creator) => {
    onPick(c);
    setQuery("");
    setActive(0);
  };

  const onKeyDown = (e: JSX.TargetedKeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive(Math.min(current + 1, options.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive(Math.max(current - 1, 0));
    } else if (e.key === "Enter" && open) {
      // Freitext ohne Treffer wird nie abgeschickt: Enter wirkt nur auf einen Vorschlag.
      e.preventDefault();
      pick(options[current]);
    } else if (e.key === "Escape") {
      setQuery("");
    }
  };

  return (
    <div class="search">
      <label for="guess" class="visually-hidden">Creator raten</label>
      <input
        id="guess"
        type="text"
        role="combobox"
        autocomplete="off"
        disabled={disabled}
        placeholder="Creator suchen …"
        aria-expanded={open}
        aria-controls="suggestions"
        aria-autocomplete="list"
        aria-activedescendant={open ? `opt-${current}` : undefined}
        value={query}
        onInput={(e) => {
          setQuery(e.currentTarget.value);
          setActive(0);
        }}
        onKeyDown={onKeyDown}
      />
      {open && (
        <ul id="suggestions" class="suggest" role="listbox">
          {options.map((c, i) => (
            <li
              id={`opt-${i}`}
              key={c.id}
              role="option"
              aria-selected={i === current}
              class={i === current ? "active" : ""}
              onClick={() => pick(c)}
            >
              <span>{c.name}</span>
              <span class="badge">{PLATFORM[c.platform as keyof typeof PLATFORM] ?? c.platform}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
