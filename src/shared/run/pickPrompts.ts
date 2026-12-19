import type { Pack } from "@/shared/bank/bankTypes";
import { hashText, type RandomSource, seededRandom, shuffled } from "@/shared/random";

const PROMPTS_PER_RUN = 7;

export function pickDailyPrompts(packs: readonly Pack[], day: string): string[] {
  const random = seededRandom(hashText(`scrollback:${day}`));
  const queues = shuffled(packs, random).map((pack) => shuffled(pack.prompts, random));
  const picked: string[] = [];
  for (
    let round = 0;
    picked.length < PROMPTS_PER_RUN && queues.some((queue) => queue[round]);
    round++
  ) {
    for (const queue of queues) {
      const prompt = queue[round];
      if (prompt && picked.length < PROMPTS_PER_RUN) picked.push(prompt.id);
    }
  }
  return shuffled(picked, random);
}

export type RandomPick = {
  packs: readonly Pack[];
  packId: string | null;
  recent: readonly string[];
};

export function pickRandomPrompts(pick: RandomPick, random: RandomSource): string[] {
  const pool = pick.packs
    .filter((pack) => pick.packId === null || pack.id === pick.packId)
    .flatMap((pack) => pack.prompts);
  const recent = new Set(pick.recent);
  const fresh = pool.filter((prompt) => !recent.has(prompt.id));
  const source = fresh.length >= PROMPTS_PER_RUN ? fresh : pool;
  return shuffled(source, random)
    .slice(0, PROMPTS_PER_RUN)
    .map((prompt) => prompt.id);
}
