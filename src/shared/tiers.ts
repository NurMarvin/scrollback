export type Tier = 0 | 1 | 2 | 3 | 4 | 5 | 6;

export type TierInfo = {
  name: string;
  points: number;
  color: number;
  square: string;
  meaning: string;
};

export const TIERS: readonly TierInfo[] = [
  {
    name: "Miss",
    points: 0,
    color: 0xf23f43,
    square: "🟥",
    meaning: "Not on the list, or out of time.",
  },
  {
    name: "Everyone",
    points: 10,
    color: 0x99aab5,
    square: "⬜",
    meaning: "The answer almost everyone gives.",
  },
  {
    name: "Member",
    points: 25,
    color: 0x3ba4f5,
    square: "🟦",
    meaning: "Common, but not the first thing people say.",
  },
  {
    name: "Regular",
    points: 45,
    color: 0x2dc770,
    square: "🟩",
    meaning: "Known to people who use Discord every day.",
  },
  {
    name: "Moderator",
    points: 65,
    color: 0xf0b232,
    square: "🟨",
    meaning: "You read changelogs for fun.",
  },
  {
    name: "Deep lore",
    points: 85,
    color: 0xf47fbd,
    square: "🟪",
    meaning: "You were there, or you read the datamining repo.",
  },
  {
    name: "Snowflake",
    points: 100,
    color: 0xa5adff,
    square: "❄️",
    meaning: "One in a snowflake: the hand-picked gem of the prompt.",
  },
];

export function tierInfo(tier: Tier): TierInfo {
  return TIERS[tier] ?? TIERS[0]!;
}

export function tierColorCss(tier: Tier): string {
  return `#${tierInfo(tier).color.toString(16).padStart(6, "0")}`;
}
