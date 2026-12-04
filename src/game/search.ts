// Autocomplete: Suche über Name und Aliase, ohne Groß-/Kleinschreibung und Umlaute ("muller" findet "Müller").
import type { Creator } from "./compare";

export function normalize(text: string): string {
  return text
    .toLowerCase()
    .replace(/ß/g, "ss")
    .replace(/ä/g, "a")
    .replace(/ö/g, "o")
    .replace(/ü/g, "u")
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "");
}

export function searchCreators(creators: Creator[], query: string, guessedIds: string[], limit = 6): Creator[] {
  const q = normalize(query.trim());
  if (q === "") return [];
  const out: Creator[] = [];
  for (const c of creators) {
    if (guessedIds.includes(c.id)) continue;
    const hit = [c.name, ...(c.aliases ?? [])].some((s) => normalize(s).includes(q));
    if (hit) out.push(c);
    if (out.length === limit) break;
  }
  return out;
}
