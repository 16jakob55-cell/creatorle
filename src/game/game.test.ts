import { describe, expect, it } from "vitest";
import { compare, type Creator } from "./compare";
import { berlinDate, puzzleNumber, START_DATE } from "./daily";
import { buildShare } from "./share";

const base: Creator = {
  id: "c-0001", name: "A", gender: "m", country: "DE", birthYear: 1995,
  platform: "youtube", categories: ["gaming", "comedy"], tier: 2,
};
const other = (o: Partial<Creator>): Creator => ({ ...base, id: "c-0002", name: "B", ...o });

describe("compare", () => {
  it("alles gleich ist grün, Win-Erkennung über Gleichheit", () => {
    const f = compare(base, { ...base, id: "c-0001" });
    expect(Object.values(f).every((c) => c.color === "green" && c.arrow === null)).toBe(true);
  });

  it("Jahrgang: gleich grün, bis 3 Jahre gelb, mehr grau, mit Pfeil zum gesuchten Wert", () => {
    expect(compare(base, other({ birthYear: 1995 })).birthYear).toEqual({ color: "green", arrow: null });
    expect(compare(base, other({ birthYear: 1998 })).birthYear).toEqual({ color: "yellow", arrow: "up" });
    expect(compare(base, other({ birthYear: 1990 })).birthYear).toEqual({ color: "gray", arrow: "down" });
    expect(compare(base, other({ birthYear: null })).birthYear).toEqual({ color: "gray", arrow: null });
    expect(compare({ ...base, birthYear: null }, other({ birthYear: 1995 })).birthYear.color).toBe("gray");
  });

  it("Kategorie: gleiche Menge grün, Schnittmenge gelb, sonst grau", () => {
    expect(compare(base, other({ categories: ["comedy", "gaming"] })).categories.color).toBe("green");
    expect(compare(base, other({ categories: ["gaming"] })).categories.color).toBe("yellow");
    expect(compare(base, other({ categories: ["gaming", "music"] })).categories.color).toBe("yellow");
    expect(compare(base, other({ categories: ["music"] })).categories.color).toBe("gray");
  });

  it("Reichweite: gleiche Stufe grün, eine daneben gelb, weiter grau, mit Pfeil", () => {
    expect(compare(base, other({ tier: 3 })).tier).toEqual({ color: "yellow", arrow: "up" });
    expect(compare(base, other({ tier: 0 })).tier).toEqual({ color: "gray", arrow: "down" });
    expect(compare(base, other({ tier: 4 })).tier).toEqual({ color: "gray", arrow: "up" });
  });

  it("Geschlecht, Land, Plattform: nur grün oder grau", () => {
    const f = compare(base, other({ gender: "w", country: "AT", platform: "tiktok" }));
    expect([f.gender.color, f.country.color, f.platform.color]).toEqual(["gray", "gray", "gray"]);
  });
});

describe("daily", () => {
  it("Berliner Datum wechselt um 00:00 Berliner Zeit, nicht UTC", () => {
    // 2026-12-04 23:30 UTC = 2026-12-05 00:30 in Berlin (Winterzeit, UTC+1)
    expect(berlinDate(new Date("2026-12-04T23:30:00Z"))).toBe("2026-12-05");
    // 2026-12-04 22:30 UTC = 2026-12-04 23:30 Berlin
    expect(berlinDate(new Date("2026-12-04T22:30:00Z"))).toBe("2026-12-04");
  });

  it("Rätselnummer zählt Kalendertage, auch über die Zeitumstellung", () => {
    expect(puzzleNumber(START_DATE)).toBe(1);
    expect(puzzleNumber("2026-12-05")).toBe(2);
    expect(puzzleNumber("2027-03-29", "2027-03-27")).toBe(3); // Umstellung auf Sommerzeit
  });
});

describe("share", () => {
  it("Kopf, Raster und Link, ohne Namen; verlorene Runde zeigt X/8", () => {
    const rows = [compare(base, other({ birthYear: 1998, tier: 0, platform: "tiktok" })), compare(base, base)];
    const text = buildShare({ puzzle: 123, rows, won: true });
    expect(text).toBe("CreatorRaten #123 2/8\n🟩🟩⬆️⬛🟩⬇️\n🟩🟩🟩🟩🟩🟩\ncreatorraten.de");
    expect(text).not.toContain("B");
    expect(buildShare({ puzzle: "Endlos", rows, won: false }).split("\n")[0]).toBe("CreatorRaten Endlos X/8");
  });
});
