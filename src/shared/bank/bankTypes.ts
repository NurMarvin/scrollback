import type { Tier } from "@/shared/tiers";

export type Answer = {
  name: string;
  aliases?: string[];
  tier: Exclude<Tier, 0>;
  fact?: string;
};

type PromptFile = {
  id: string;
  prompt: string;
  hint?: string;
  answers: Answer[];
};

export type PackFile = { pack: string; prompts: PromptFile[] };

export type Prompt = PromptFile & { packId: string; packName: string };

export type Pack = { id: string; name: string; channel: string; prompts: Prompt[] };

export type Bank = { packs: Pack[]; prompts: Map<string, Prompt> };

export type Poster = "discord" | "datamining" | "mods" | "dev" | "drama" | "community";

export type HistoryEvent = {
  date: string;
  precision: "day" | "month";
  by: Poster;
  text: string;
};
