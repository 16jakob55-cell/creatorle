import { useState } from "preact/hooks";
import { countryName } from "../game/endless";
import type { Settings } from "../game/settings";
import Sheet from "./Sheet";

type Props = {
  settings: Settings;
  onChange: (s: Settings) => void;
  onResetStats: () => void;
  onClose: () => void;
  // Nur im Endlos-Modus: alle Ländercodes der Creator und die gewählten (leer = alle)
  countries?: string[];
  selected?: string[];
  onCountries?: (c: string[]) => void;
};

export default function SettingsSheet({ settings, onChange, onResetStats, onClose, countries, selected, onCountries }: Props) {
  const [askReset, setAskReset] = useState(false);
  const set = (patch: Partial<Settings>) => onChange({ ...settings, ...patch });

  return (
    <Sheet title="Einstellungen" onClose={onClose}>
      <label class="row">
        <input type="checkbox" checked={settings.theme === "light"} onChange={(e) => set({ theme: e.currentTarget.checked ? "light" : "dark" })} />
        Hellmodus
      </label>
      <label class="row">
        <input type="checkbox" checked={settings.contrast} onChange={(e) => set({ contrast: e.currentTarget.checked })} />
        Kontrastfarben (Orange/Blau statt Grün/Gelb)
      </label>
      <label class="row">
        <input type="checkbox" checked={!settings.motion} onChange={(e) => set({ motion: !e.currentTarget.checked })} />
        Animationen aus
      </label>
      {countries && selected && onCountries && (
        <>
          <h3>Endlos-Modus: Länder</h3>
          <p class="hint">Nur Creator aus den gewählten Ländern kommen vor. Ohne Auswahl sind alle dabei. Das Tagesrätsel bleibt unverändert.</p>
          {countries.map((code) => (
            <label class="row" key={code}>
              <input
                type="checkbox"
                checked={selected.includes(code)}
                onChange={(e) => onCountries(e.currentTarget.checked ? [...selected, code] : selected.filter((x) => x !== code))}
              />
              {countryName(code)}
            </label>
          ))}
        </>
      )}
      <h3>Statistik</h3>
      {askReset ? (
        <>
          <p class="hint">Gespielt, Serien und Verteilung werden gelöscht. Das lässt sich nicht rückgängig machen.</p>
          <button class="btn" onClick={onResetStats}>Ja, zurücksetzen</button>
          <button class="btn ghost" onClick={() => setAskReset(false)}>Abbrechen</button>
        </>
      ) : (
        <button class="btn ghost" onClick={() => setAskReset(true)}>Statistik zurücksetzen</button>
      )}
    </Sheet>
  );
}
