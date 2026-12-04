// Vergleich eines Tipps mit dem gesuchten Creator. Regeln: Spec "Feedback-Regeln".
export type Creator = {
  id: string;
  name: string;
  aliases?: string[];
  dailyEligible?: boolean;
  gender: string;
  country: string;
  birthYear: number | null;
  platform: string;
  categories: string[];
  tier: number;
};

export type Color = "green" | "yellow" | "gray";
export type Arrow = "up" | "down" | null;
export type Cell = { color: Color; arrow: Arrow };
export type Feedback = Record<"gender" | "country" | "birthYear" | "platform" | "categories" | "tier", Cell>;

const cell = (same: boolean): Cell => ({ color: same ? "green" : "gray", arrow: null });
const arrowTo = (guess: number, target: number): Arrow => (target > guess ? "up" : target < guess ? "down" : null);

export function compare(guess: Creator, target: Creator): Feedback {
  const g = guess.birthYear;
  const t = target.birthYear;
  const yearDiff = g !== null && t !== null ? Math.abs(g - t) : null;
  const shared = guess.categories.filter((c) => target.categories.includes(c)).length;
  const sameCats = shared > 0 && shared === guess.categories.length && shared === target.categories.length;

  return {
    gender: cell(guess.gender === target.gender),
    country: cell(guess.country === target.country),
    birthYear:
      yearDiff === null
        ? { color: "gray", arrow: null }
        : {
            color: yearDiff === 0 ? "green" : yearDiff <= 3 ? "yellow" : "gray",
            arrow: g !== t ? arrowTo(g as number, t as number) : null,
          },
    platform: cell(guess.platform === target.platform),
    categories: {
      color: sameCats ? "green" : shared > 0 ? "yellow" : "gray",
      arrow: null,
    },
    tier: {
      color: guess.tier === target.tier ? "green" : Math.abs(guess.tier - target.tier) === 1 ? "yellow" : "gray",
      arrow: arrowTo(guess.tier, target.tier),
    },
  };
}

export const isWin = (guess: Creator, target: Creator) => guess.id === target.id;
