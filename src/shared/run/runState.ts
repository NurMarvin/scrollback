import { judgeGuess } from "@/shared/answers/judgeGuess";
import type { Prompt } from "@/shared/bank/bankTypes";
import { type Tier, tierInfo } from "@/shared/tiers";

export const SECONDS_PER_PROMPT = 25;

export type RunMode = "daily" | "unlimited";

export type Miss = { guess: string; isAmbiguous: boolean };

export type PromptResult = {
  guess: string;
  answerIndex: number | null;
  tier: Tier;
  misses: Miss[];
};

export type Run = {
  id: string;
  title: string;
  startedAt: number;
  mode: RunMode;
  packId: string | null;
  day: string;
  promptIds: string[];
  position: number;
  results: PromptResult[];
  misses: Miss[];
  phase: "asking" | "revealed" | "finished";
  deadline: number;
};

export type RunStart = Pick<Run, "id" | "title" | "mode" | "packId" | "day" | "promptIds">;

export function startRun(start: RunStart, now: number): Run {
  return {
    ...start,
    startedAt: now,
    position: 0,
    results: [],
    misses: [],
    phase: "asking",
    deadline: now + SECONDS_PER_PROMPT * 1000,
  };
}

function settle(run: Run, result: Omit<PromptResult, "misses">): Run {
  const settled = { ...result, misses: run.misses };
  return { ...run, results: [...run.results, settled], misses: [], phase: "revealed" };
}

export function submitGuess(run: Run, prompt: Prompt, guess: string): Run {
  if (run.phase !== "asking") return run;
  const verdict = judgeGuess(prompt.answers, guess);
  if (verdict.kind === "empty") return run;
  if (verdict.kind === "accepted") {
    const tier = prompt.answers[verdict.index]?.tier ?? 0;
    return settle(run, { guess, answerIndex: verdict.index, tier });
  }
  return { ...run, misses: [...run.misses, { guess, isAmbiguous: verdict.kind === "ambiguous" }] };
}

export function passPrompt(run: Run): Run {
  if (run.phase !== "asking") return run;
  return settle(run, { guess: "", answerIndex: null, tier: 0 });
}

export function expireIfLate(run: Run, now: number): Run {
  return run.phase === "asking" && now >= run.deadline ? passPrompt(run) : run;
}

export function advance(run: Run, now: number): Run {
  if (run.phase !== "revealed") return run;
  if (run.position + 1 >= run.promptIds.length) return { ...run, phase: "finished" };
  return {
    ...run,
    position: run.position + 1,
    phase: "asking",
    deadline: now + SECONDS_PER_PROMPT * 1000,
  };
}

export function totalPoints(run: Run): number {
  return pointsAfter(run, run.results.length - 1);
}

export function pointsAfter(run: Run, position: number): number {
  return run.results
    .slice(0, position + 1)
    .reduce((sum, result) => sum + tierInfo(result.tier).points, 0);
}

export function maxPoints(run: Run): number {
  return run.promptIds.length * tierInfo(6).points;
}
