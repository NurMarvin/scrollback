import { useEffect, useState } from "react";

import type { Bank } from "@/shared/bank/bankTypes";
import { dayKey } from "@/shared/localDate";
import { newRun } from "@/shared/run/newRun";
import { readRun, saveRun } from "@/shared/run/runArchive";
import {
  advance,
  answerSuggestion,
  expireIfLate,
  passPrompt,
  type Run,
  type RunMode,
  submitGuess,
  totalPoints,
} from "@/shared/run/runState";
import { recordRun } from "@/shared/stats";

// A locked run is a past day's post: it can be read but never played or timed again.
export type RunTarget = {
  id: string;
  mode: RunMode;
  packId: string | null;
  day: string;
  title: string;
  isLocked: boolean;
};

function restore(target: RunTarget, bank: Bank): Run | null {
  const stored = readRun(target.id);
  if (stored === null || !stored.promptIds.every((id) => bank.prompts.has(id))) return null;
  return target.isLocked ? stored : expireIfLate(stored, Date.now());
}

export function useRun(target: RunTarget, bank: Bank) {
  const [run, setRun] = useState(() => restore(target, bank));
  const [now, setNow] = useState(() => Date.now());

  const save = (next: Run, at: number) => {
    setRun(next);
    saveRun(next, bank, at);
    if (next.phase === "finished" && run?.phase !== "finished") {
      const tiers = next.results.map((result) => result.tier);
      const isTodaysDaily = next.mode === "daily" && next.day === dayKey(new Date(at));
      recordRun(tiers, totalPoints(next), isTodaysDaily ? next.day : null);
    }
  };

  const isTicking = run?.phase === "asking" && !target.isLocked;
  useEffect(() => {
    if (!isTicking) return;
    const timer = setInterval(() => setNow(Date.now()), 200);
    return () => clearInterval(timer);
  }, [isTicking]);

  if (isTicking && now >= run.deadline) save(expireIfLate(run, now), now);

  const prompt = run ? bank.prompts.get(run.promptIds[run.position] ?? "") : undefined;
  const canPlay = !target.isLocked;
  return {
    run,
    prompt,
    isLocked: target.isLocked,
    secondsLeft: isTicking ? Math.max(0, (run.deadline - now) / 1000) : 0,
    start: () => {
      const at = Date.now();
      if (canPlay && run === null) save(newRun(target, bank, at), at);
    },
    guess: (text: string) =>
      canPlay && run && prompt && save(submitGuess(run, prompt, text), Date.now()),
    pass: () => canPlay && run && save(passPrompt(run), Date.now()),
    answerSuggestion: (isAccepted: boolean) =>
      canPlay && run && prompt && save(answerSuggestion(run, prompt, isAccepted), Date.now()),
    next: () => {
      const at = Date.now();
      if (canPlay && run) save(advance(run, at), at);
    },
  };
}
