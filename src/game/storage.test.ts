import { describe, expect, it } from "vitest";
import { msUntilNextMidnight } from "./daily";
import { currentStreak, emptyStats, loadDaily, loadStats, recordFinish, saveDaily } from "./storage";

const memKV = (init: Record<string, string> = {}) => {
  const m = new Map(Object.entries(init));
  return {
    getItem: (k: string) => m.get(k) ?? null,
    setItem: (k: string, v: string) => void m.set(k, v),
  };
};

describe("Spielstand", () => {
  it("gleiche Rätselnummer wird wiederhergestellt, andere beginnt neu", () => {
    const kv = memKV();
    saveDaily(kv, { v: 1, number: 5, guesses: ["c-0001"], status: "playing" });
    expect(loadDaily(kv, 5).guesses).toEqual(["c-0001"]);
    expect(loadDaily(kv, 6).guesses).toEqual([]);
  });

  it("kaputtes JSON führt nicht zum Absturz", () => {
    expect(loadDaily(memKV({ "daily-state": "{kaputt" }), 1).status).toBe("playing");
    expect(loadStats(memKV({ "daily-stats": "{kaputt" }))).toEqual(emptyStats());
  });
});

describe("Statistik und Serie", () => {
  it("zählt Siege, Verteilung und Gewinnrate-Basis", () => {
    let s = recordFinish(emptyStats(), 1, true, 3);
    s = recordFinish(s, 2, false, 8);
    expect(s.played).toBe(2);
    expect(s.wins).toBe(1);
    expect(s.dist[2]).toBe(1);
    expect(s.dist.reduce((a, b) => a + b)).toBe(1);
  });

  it("Serie läuft weiter bei aufeinanderfolgenden Rätseln, Verlust oder Lücke setzt zurück", () => {
    let s = recordFinish(emptyStats(), 10, true, 2);
    s = recordFinish(s, 11, true, 4);
    expect(s.streak).toBe(2);
    expect(s.best).toBe(2);
    s = recordFinish(s, 13, true, 1); // Rätsel 12 fehlt
    expect(s.streak).toBe(1);
    s = recordFinish(s, 14, false, 8);
    expect(s.streak).toBe(0);
    expect(s.best).toBe(2);
  });

  it("angezeigte Serie ist 0, wenn der letzte Sieg älter als gestern ist", () => {
    const s = recordFinish(emptyStats(), 10, true, 2);
    expect(currentStreak(s, 11)).toBe(1);
    expect(currentStreak(s, 12)).toBe(0);
  });
});

describe("Countdown", () => {
  it("bis 00:00 Berlin im Winter", () => {
    // 13:00 Berlin (MEZ) am 4.12. → 11 Stunden bis Mitternacht
    expect(msUntilNextMidnight(Date.parse("2026-12-04T12:00:00Z"))).toBe(11 * 3600e3);
  });

  it("zählt bei Zeitumstellung korrekt (Sommerzeit beginnt 28.03.2027, 23-Stunden-Tag)", () => {
    // 28.03.2027 00:00 Berlin (MEZ) → nächste Mitternacht ist nach 23 Stunden
    expect(msUntilNextMidnight(Date.parse("2027-03-27T23:00:00Z"))).toBe(23 * 3600e3);
  });
});
