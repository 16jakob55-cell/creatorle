// Erzeugt src/data/schedule.json für 365 Tage ab heute (Berlin). Aufruf: node scripts/build-schedule.ts
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { extendSchedule, type Schedule } from "../src/game/schedule.ts";
import { START_DATE } from "../src/game/daily.ts";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const schedulePath = resolve(root, "src/data/schedule.json");
const creators = JSON.parse(readFileSync(resolve(root, "src/data/creators.json"), "utf8")).creators as {
  id: string;
  dailyEligible: boolean;
}[];

const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Berlin" }).format(new Date());
const dayNumber = (d: string) => Math.round((Date.parse(d) - Date.parse(START_DATE)) / 86400000) + 1;
const fromNumber = dayNumber(today);
const targetCount = fromNumber + 364;

const current: Schedule = existsSync(schedulePath)
  ? JSON.parse(readFileSync(schedulePath, "utf8"))
  : { version: 1, start: START_DATE, ids: [] };

const next = extendSchedule(
  current,
  creators.filter((c) => c.dailyEligible).map((c) => c.id),
  targetCount,
  fromNumber,
);
writeFileSync(schedulePath, JSON.stringify(next, null, 2) + "\n");
console.log(`OK: ${next.ids.length} Tage geplant (bis Rätsel #${targetCount}), ab heute Rätsel #${fromNumber}`);
