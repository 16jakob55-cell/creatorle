// Einstellungen im localStorage. v: 1 wie bei allen Einträgen.
export type Settings = {
  v: 1;
  theme: "dark" | "light"; // Dunkel ist Standard
  contrast: boolean; // Orange/Blau statt Grün/Gelb
  motion: boolean; // false = Animationen aus
  helpSeen: boolean; // Anleitung beim ersten Besuch
};
type KV = Pick<Storage, "getItem" | "setItem">;
const KEY = "settings";

export const defaultSettings = (): Settings => ({ v: 1, theme: "dark", contrast: false, motion: true, helpSeen: false });

export function loadSettings(kv: KV): Settings {
  try {
    const s = JSON.parse(kv.getItem(KEY) ?? "null") as Settings | null;
    return s && s.v === 1 ? { ...defaultSettings(), ...s } : defaultSettings();
  } catch {
    return defaultSettings();
  }
}

export function saveSettings(kv: KV, s: Settings): void {
  try {
    kv.setItem(KEY, JSON.stringify(s));
  } catch {
    // Speicher gesperrt: Einstellung gilt nur für diesen Besuch
  }
}

// Setzt die Schalter am <html>-Element; CSS und das Inline-Skript im Kopf lesen sie.
export function applySettings(root: HTMLElement, s: Settings): void {
  root.dataset.theme = s.theme;
  root.dataset.contrast = s.contrast ? "on" : "off";
  root.dataset.motion = s.motion ? "on" : "off";
}
