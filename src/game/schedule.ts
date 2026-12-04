// Tagesplan: Rätsel-Nummer -> Creator-ID. Nur anhängen, nie umsortieren (Plan: Tagesplan).
export const REPEAT_GAP = 120;

export interface Schedule {
  version: 1;
  start: string;
  ids: string[];
}

// Deterministischer Zufall, damit derselbe Eingabestand immer denselben Plan ergibt.
function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Ergänzt den Plan auf `targetCount` Tage. Bereits vergebene Tage bleiben unangetastet,
 * außer ab `fromNumber` (heute) stehen dort Creator, die nicht mehr tagesgeeignet sind:
 * die bekommen einen Ersatz. Wirft, wenn zu wenige geeignete Creator für den Abstand da sind.
 */
export function extendSchedule(
  schedule: Schedule,
  eligibleIds: string[],
  targetCount: number,
  fromNumber: number,
  seed = 1,
): Schedule {
  const eligible = [...new Set(eligibleIds)].sort();
  if (eligible.length < REPEAT_GAP) {
    throw new Error(`Nur ${eligible.length} tagesgeeignete Creator, mindestens ${REPEAT_GAP} nötig.`);
  }
  const ok = new Set(eligible);
  const ids = schedule.ids.slice();
  const random = rng(seed + ids.length);

  const pick = (index: number) => {
    const recent = new Set(ids.slice(Math.max(0, index - REPEAT_GAP + 1), index));
    const pool = eligible.filter((id) => !recent.has(id));
    return pool[Math.floor(random() * pool.length)];
  };

  for (let i = Math.max(0, fromNumber - 1); i < ids.length; i++) {
    if (!ok.has(ids[i])) ids[i] = pick(i);
  }
  while (ids.length < targetCount) ids.push(pick(ids.length));

  return { ...schedule, ids };
}
