import { describe, expect, it } from "vitest";
import { searchCreators } from "./search";
import { dailyTarget } from "./daily";

const list = [
  { id: "c-0001", name: "Max Müller", aliases: ["Maxi"], dailyEligible: true },
  { id: "c-0002", name: "Anna Öztürk", aliases: [], dailyEligible: false },
  { id: "c-0003", name: "Strasse TV", aliases: ["Straße"], dailyEligible: true },
] as any[];

describe("searchCreators", () => {
  it("findet ohne Umlaute und Groß-/Kleinschreibung, auch über Aliase", () => {
    expect(searchCreators(list, "muller", []).map((c) => c.id)).toEqual(["c-0001"]);
    expect(searchCreators(list, "MAXI", []).map((c) => c.id)).toEqual(["c-0001"]);
    expect(searchCreators(list, "oztu", []).map((c) => c.id)).toEqual(["c-0002"]);
    expect(searchCreators(list, "strasse", []).map((c) => c.id)).toEqual(["c-0003"]);
  });

  it("schließt schon geratene Creator aus und ist bei leerer Eingabe leer", () => {
    expect(searchCreators(list, "m", ["c-0001"])).toEqual([]);
    expect(searchCreators(list, "  ", [])).toEqual([]);
  });

  it("begrenzt die Vorschläge auf 6", () => {
    const many = Array.from({ length: 10 }, (_, i) => ({ id: `c-${i}`, name: `Test ${i}`, aliases: [] }));
    expect(searchCreators(many, "test", [])).toHaveLength(6);
  });
});

describe("dailyTarget", () => {
  it("wählt nur tagesgeeignete Creator", () => {
    expect(dailyTarget(list, 1).id).toBe("c-0001");
    expect(dailyTarget(list, 2).id).toBe("c-0003");
    expect(dailyTarget(list, 3).id).toBe("c-0001");
  });
});
