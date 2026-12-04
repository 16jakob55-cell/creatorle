export const PLATFORM: Record<string, string> = {
  youtube: "YouTube",
  twitch: "Twitch",
  tiktok: "TikTok",
  instagram: "Instagram",
};

export const GENDER: Record<string, string> = { m: "Mann", w: "Frau", d: "divers", gruppe: "Gruppe" };

// Reichweiten-Stufen aus creators.schema.json (tier 0–4)
export const TIER = ["<500k", "500k–1M", "1M–3M", "3M–10M", ">10M"];
