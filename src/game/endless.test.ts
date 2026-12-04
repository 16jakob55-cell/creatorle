import { describe, expect, it } from "vitest";
import { pickEndless, addRecent, filterPool, countryName } from "./endless";
import { emptyStats, loadEndless, recordEndless, RECENT_LIMIT, type EndlessStats } from "./storage";

const all = Array.from({ length: 30 }, (_, i) => ({ id: `c-${String(i + 1).padStart(4, "0")}` }));
const memKV = () => {
  const m = new Map<string, string>();
  return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v) };
};

describe("pickEndless", () => {
  it("nimmt nie das heutige Ziel und nie die letzten Ziele", () => {
    const recent = all.slice(1, 21).map((c) => c.id); // c-0002 … c-0021
    for (let i = 0; i < 200; i++) {
      const t = pickEndless(all, { today: "c-0001", recent }, () => i / 200);
      expect(t.id).not.toBe("c-0001");
      expect(recent).not.toContain(t.id);
    }
  });

  it("fällt bei zu kleiner Liste auf die Wiederhol-Sperre zurück, nie auf das heutige Ziel", () => {
    const small = [{ id: "a" }, { id: "b" }];
    expect(pickEndless(small, { today: "a", recent: ["b"] }, () => 0).id).toBe("b");
  });

  it("zieht bei Länderfilter nur aus dem Filter, auch wenn die Wiederhol-Sperre greift", () => {
    const creators = [
      { id: "de-1", country: "DE" }, { id: "de-2", country: "DE" }, { id: "x-1", country: "other" },
    ];
    const pool = filterPool(creators, ["DE"]);
    for (let i = 0; i < 50; i++) {
      const t = pickEndless(pool, { today: "de-1", recent: ["de-2"] }, () => i / 50);
      expect(t.country).toBe("DE");
    }
    expect(filterPool(creators, [])).toHaveLength(3);
  });

  it("gibt bei einem einzigen Creator im Filter trotzdem ein Ziel zurück", () => {
    const pool = [{ id: "a" }];
    expect(pickEndless(pool, { today: "a", recent: [] }, () => 0).id).toBe("a");
  });

  it("countryName zeigt Ländernamen auf Deutsch und Sonstige", () => {
    expect(countryName("DE")).toBe("Deutschland");
    expect(countryName("other")).toBe("Sonstige");
  });

  it("addRecent hält höchstens RECENT_LIMIT Einträge, neueste zuerst", () => {
    let r: string[] = [];
    for (let i = 0; i < RECENT_LIMIT + 5; i++) r = addRecent(r, `x${i}`);
    expect(r).toHaveLength(RECENT_LIMIT);
    expect(r[0]).toBe(`x${RECENT_LIMIT + 4}`);
  });
});

describe("Endlos-Statistik", () => {
  const start: EndlessStats = { ...emptyStats(), recent: [] };

  it("Serie zählt nur Endlos-Siege, Verlust setzt zurück", () => {
    let s = recordEndless(start, true, 3);
    s = recordEndless(s, true, 1);
    expect(s.streak).toBe(2);
    s = recordEndless(s, false, 8);
    expect(s.streak).toBe(0);
    expect(s.best).toBe(2);
    expect(s.dist[2]).toBe(1);
    expect(s.played).toBe(3);
  });

  it("kaputter Endlos-Stand führt nicht zum Absturz", () => {
    expect(loadEndless({ getItem: () => "{kaputt", setItem: () => {} })).toBeNull();
    expect(loadEndless(memKV())).toBeNull();
  });
});
