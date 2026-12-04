import { describe, expect, it } from "vitest";
import { defaultSettings, loadFilter, loadSettings, saveFilter, saveSettings } from "./settings";

const memKV = (initial?: string) => {
  const m = new Map<string, string>(initial ? [["settings", initial]] : []);
  return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v) };
};

describe("settings", () => {
  it("nimmt Standardwerte ohne Eintrag und bei kaputtem JSON", () => {
    expect(loadSettings(memKV())).toEqual(defaultSettings());
    expect(loadSettings(memKV("{kaputt"))).toEqual(defaultSettings());
  });

  it("speichert und lädt wieder", () => {
    const kv = memKV();
    const s = { ...defaultSettings(), theme: "light" as const, contrast: true };
    saveSettings(kv, s);
    expect(loadSettings(kv)).toEqual(s);
  });

  it("Länder-Filter: leer ohne Eintrag, speichert und lädt wieder", () => {
    const kv = memKV();
    expect(loadFilter(kv)).toEqual([]);
    saveFilter(kv, ["DE"]);
    expect(loadFilter(kv)).toEqual(["DE"]);
  });
});
