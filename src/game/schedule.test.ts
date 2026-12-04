import { describe, expect, it } from "vitest";
import { extendSchedule, REPEAT_GAP, type Schedule } from "./schedule";

const pool = (n: number) => Array.from({ length: n }, (_, i) => `c-${String(i + 1).padStart(4, "0")}`);
const empty: Schedule = { version: 1, start: "2026-12-04", ids: [] };

describe("extendSchedule", () => {
  it("füllt auf die Zielzahl und hält den Abstand ein", () => {
    const s = extendSchedule(empty, pool(130), 365, 1);
    expect(s.ids).toHaveLength(365);
    for (let i = 0; i < s.ids.length; i++) {
      for (let j = Math.max(0, i - REPEAT_GAP + 1); j < i; j++) expect(s.ids[j]).not.toBe(s.ids[i]);
    }
  });

  it("ändert bestehende vergangene Tage nicht", () => {
    const first = extendSchedule(empty, pool(130), 10, 1);
    const more = extendSchedule(first, pool(130), 20, 1);
    expect(more.ids.slice(0, 10)).toEqual(first.ids);
  });

  it("ersetzt ab heute nicht mehr tagesgeeignete Creator", () => {
    const first = extendSchedule(empty, pool(130), 30, 1);
    const removed = first.ids[20];
    const rest = pool(130).filter((id) => id !== removed);
    const next = extendSchedule(first, rest, 30, 15);
    expect(next.ids.slice(0, 14)).toEqual(first.ids.slice(0, 14));
    expect(next.ids).not.toContain(removed);
  });

  it("bricht ab, wenn zu wenige Creator für den Abstand da sind", () => {
    expect(() => extendSchedule(empty, pool(30), 365, 1)).toThrow(/mindestens 120/);
  });
});
