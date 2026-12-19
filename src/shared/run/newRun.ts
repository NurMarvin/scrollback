import type { Bank } from "@/shared/bank/bankTypes";
import { dayKey } from "@/shared/localDate";
import { readStored, writeStored } from "@/shared/storage";

import { pickDailyPrompts, pickRandomPrompts } from "./pickPrompts";
import { type Run, type RunMode, startRun } from "./runState";

const RECENT_KEY = "scrollback:recent";

export type NewRun = {
  id?: string;
  mode: RunMode;
  packId: string | null;
  title: string;
  day?: string;
};

export function dailyRunId(day: string): string {
  return `daily-${day}`;
}

function freshPromptIds(bank: Bank, packId: string | null): string[] {
  const recent = readStored<string[]>(RECENT_KEY, []);
  const promptIds = pickRandomPrompts({ packs: bank.packs, packId, recent }, Math.random);
  writeStored(RECENT_KEY, [...promptIds, ...recent].slice(0, Math.floor(bank.prompts.size * 0.6)));
  return promptIds;
}

export function newRun({ id, mode, packId, title, day }: NewRun, bank: Bank, now: number): Run {
  const runDay = day ?? dayKey(new Date(now));
  if (mode === "daily") {
    const promptIds = pickDailyPrompts(bank.packs, runDay);
    return startRun(
      { id: dailyRunId(runDay), title, mode, packId: null, day: runDay, promptIds },
      now,
    );
  }
  const promptIds = freshPromptIds(bank, packId);
  return startRun({ id: id ?? now.toString(36), title, mode, packId, day: runDay, promptIds }, now);
}
