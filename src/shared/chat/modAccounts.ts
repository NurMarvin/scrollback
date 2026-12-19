import type { Person } from "./people";

const MOD_ACCOUNTS: ReadonlyArray<{ keywords: string[]; name: string; avatar: string }> = [
  { keywords: ["BetterDiscord"], name: "BetterDiscord", avatar: "betterdiscord" },
  { keywords: ["Powercord"], name: "Powercord", avatar: "powercord" },
  { keywords: ["Replugged"], name: "Replugged", avatar: "replugged" },
  { keywords: ["GooseMod"], name: "GooseMod", avatar: "goosemod" },
  { keywords: ["ArmCord", "Legcord"], name: "Legcord", avatar: "legcord" },
  { keywords: ["Aliucord"], name: "Aliucord", avatar: "aliucord" },
  { keywords: ["Enmity"], name: "Enmity", avatar: "enmity" },
  { keywords: ["Vesktop"], name: "Vesktop", avatar: "vencord" },
  { keywords: ["Equicord"], name: "Equicord", avatar: "equicord" },
  { keywords: ["Vencord"], name: "Vencord", avatar: "vencord" },
  { keywords: ["Revenge"], name: "Revenge", avatar: "revenge" },
  { keywords: ["Bunny", "Pyoncord"], name: "Bunny", avatar: "bunny" },
  { keywords: ["Vendetta"], name: "Vendetta", avatar: "vendetta" },
  { keywords: ["shelter"], name: "shelter", avatar: "shelter" },
  { keywords: ["Moonlight"], name: "moonlight", avatar: "moonlight" },
];

export const MOD_PEOPLE: readonly Person[] = MOD_ACCOUNTS.map((account, index) => ({
  id: String(120 + index),
  name: account.name,
  avatar: account.avatar,
  isBot: false,
}));

function firstMention(text: string, keywords: readonly string[]): number {
  const positions = keywords.map((keyword) => text.indexOf(keyword)).filter((at) => at >= 0);
  return positions.length ? Math.min(...positions) : Infinity;
}

export function modPersonFor(text: string): Person | undefined {
  const ranked = MOD_ACCOUNTS.map((account, index) => ({
    index,
    at: firstMention(text, account.keywords),
  }))
    .filter((entry) => entry.at !== Infinity)
    .toSorted((left, right) => left.at - right.at);
  const first = ranked[0];
  return first === undefined ? undefined : MOD_PEOPLE[first.index];
}
