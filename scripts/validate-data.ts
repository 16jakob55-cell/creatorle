// Prüft src/data/creators.json gegen creators.schema.json. Aufruf: node scripts/validate-data.ts [pfad]
// Läuft vor jedem Build (prebuild); ein Fehler bricht den Build ab, die alte Version bleibt online.
import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const dataPath = process.argv[2] ?? resolve(root, "src/data/creators.json");
const schema: any = JSON.parse(readFileSync(resolve(root, "src/data/creators.schema.json"), "utf8"));
const creatorSchema = schema.$defs.creator;
const props = creatorSchema.properties;
const allowedKeys = new Set(Object.keys(props));

const errors: string[] = [];
let data: any;
try {
  data = JSON.parse(readFileSync(dataPath, "utf8"));
} catch (e) {
  console.error(`FEHLER: ${dataPath} ist kein gültiges JSON\n${e}`);
  process.exit(1);
}

if (data.version !== 1) errors.push('version muss 1 sein');
if (!Array.isArray(data.creators) || data.creators.length === 0) {
  errors.push("creators fehlt oder ist leer");
}

const ids = new Set<string>();
const names = new Set<string>();

(Array.isArray(data.creators) ? data.creators : []).forEach((c: any, i: number) => {
  const where = `creators[${i}] (${c?.id ?? "ohne id"})`;
  if (typeof c !== "object" || c === null) return errors.push(`${where}: kein Objekt`);

  for (const key of creatorSchema.required) {
    if (!(key in c)) errors.push(`${where}: Pflichtfeld "${key}" fehlt`);
  }
  for (const key of Object.keys(c)) {
    if (!allowedKeys.has(key)) errors.push(`${where}: unbekanntes Feld "${key}"`);
  }

  if (typeof c.id !== "string" || !/^c-\d{4}$/.test(c.id)) errors.push(`${where}: id muss Format c-0001 haben`);
  else if (ids.has(c.id)) errors.push(`${where}: doppelte ID`);
  else ids.add(c.id);

  if (typeof c.name !== "string" || c.name.trim() === "") errors.push(`${where}: name fehlt`);
  else {
    const key = c.name.trim().toLowerCase();
    if (names.has(key)) errors.push(`${where}: doppelter Name "${c.name}"`);
    names.add(key);
  }

  if (!Array.isArray(c.aliases) || c.aliases.some((a: unknown) => typeof a !== "string")) {
    errors.push(`${where}: aliases muss eine Liste von Texten sein`);
  }
  if (!props.gender.enum.includes(c.gender)) errors.push(`${where}: unbekannte gender "${c.gender}"`);
  if (!props.country.enum.includes(c.country)) errors.push(`${where}: unbekannte country "${c.country}"`);
  if (!props.platform.enum.includes(c.platform)) errors.push(`${where}: unbekannte platform "${c.platform}"`);

  const isYear = Number.isInteger(c.birthYear) && c.birthYear >= 1900 && c.birthYear <= 2100;
  if (c.birthYear !== null && !isYear) errors.push(`${where}: birthYear muss Jahr oder null sein`);
  if (c.gender === "gruppe" && c.birthYear !== null) errors.push(`${where}: Gruppen haben birthYear null`);

  const cats = c.categories;
  if (!Array.isArray(cats) || cats.length < 1 || cats.length > 3) {
    errors.push(`${where}: categories braucht 1–3 Einträge`);
  } else {
    if (new Set(cats).size !== cats.length) errors.push(`${where}: categories doppelt`);
    for (const cat of cats) {
      if (!props.categories.items.enum.includes(cat)) errors.push(`${where}: unbekannte Kategorie "${cat}"`);
    }
  }

  if (!Number.isInteger(c.tier) || c.tier < 0 || c.tier > 4) errors.push(`${where}: tier muss 0–4 sein`);

  let urlOk = false;
  try {
    urlOk = typeof c.url === "string" && new URL(c.url).protocol === "https:";
  } catch {
    urlOk = false;
  }
  if (!urlOk) errors.push(`${where}: url muss eine https-Adresse sein`);

  if (typeof c.dailyEligible !== "boolean") errors.push(`${where}: dailyEligible muss true oder false sein`);

  const d = c.verifiedAt;
  const t = typeof d === "string" ? Date.parse(d) : NaN;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(d)) || Number.isNaN(t) || new Date(t).toISOString().slice(0, 10) !== d) {
    errors.push(`${where}: verifiedAt muss ein gültiges Datum YYYY-MM-DD sein`);
  }
});

if (errors.length > 0) {
  console.error(`FEHLER in ${dataPath}:`);
  for (const e of errors) console.error(`  - ${e}`);
  process.exit(1);
}
console.log(`OK: ${ids.size} Creator geprüft (${dataPath})`);
