import type { Pack } from "@/shared/bank/bankTypes";
import { dailyNumber, dayKey, monthYear } from "@/shared/localDate";
import { type Run, type RunMode, SECONDS_PER_PROMPT } from "@/shared/run/runState";
import { dateAtDepth, depthOf } from "@/shared/run/scrollDepth";
import { type Tier, tierInfo } from "@/shared/tiers";

export function introText(mode: RunMode, pack: Pack | undefined, day: string): string {
  if (mode === "daily" && day !== dayKey(new Date())) {
    return `## Daily #${dailyNumber(day)}\nYou didn't play this one, and only today's daily can be played. The prompts stay hidden so nobody can practise them.`;
  }
  if (mode === "daily") {
    return `## Daily #${dailyNumber(day)}\nSeven prompts about Discord, the same for everyone today. You have ${SECONDS_PER_PROMPT} seconds each and wrong guesses only cost time.\nRarer answers score more, and every point scrolls Discord's history further back toward May 2015.\n-# Press Enter or Start when you're ready.`;
  }
  const scope = pack ? `the **${pack.name}** pack` : "every pack";
  return `## ${pack ? pack.name : "Unlimited"}\nSeven random prompts from ${scope}. Same rules: ${SECONDS_PER_PROMPT} seconds each, rarer answers dig deeper.\n-# Press Enter or Start when you're ready.`;
}

export function summaryOf(run: Run | null): string {
  if (run === null) return "";
  const reached = monthYear(dateAtDepth(depthOf(run), new Date()));
  const squares = run.results.map((result) => tierInfo(result.tier).square).join("");
  return `Scrolled back to **${reached}**\n${squares}`;
}

type RevealInfo = { points: number; tier: Tier; key: string; isSnowflake: boolean };

export function revealOf(run: Run | null): RevealInfo {
  const result = run?.phase === "revealed" ? run.results[run.position] : undefined;
  if (run === null || result === undefined)
    return { points: 0, tier: 0, key: "", isSnowflake: false };
  const info = tierInfo(result.tier);
  return {
    points: info.points,
    tier: result.tier,
    key: `${run.promptIds.join()}:${run.position}`,
    isSnowflake: info.name === "Snowflake",
  };
}
