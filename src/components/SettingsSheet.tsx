import { useState } from "preact/hooks";
import type { Settings } from "../game/settings";
import Sheet from "./Sheet";

type Props = {
  settings: Settings;
  onChange: (s: Settings) => void;
  onResetStats: () => void;
  onClose: () => void;
};

export default function SettingsSheet({ settings, onChange, onResetStats, onClose }: Props) {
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
