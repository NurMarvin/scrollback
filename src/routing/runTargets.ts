import type { RunTarget } from "@/features/game/useRun";
import { dailyNumber, dayKey } from "@/shared/localDate";
import { dailyRunId } from "@/shared/run/newRun";
import { readRun } from "@/shared/run/runArchive";
import { threadTitleOf } from "@/shared/run/threadTitle";

const DAY_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

export function isDailyDay(day: string): boolean {
  return DAY_PATTERN.test(day) && dailyNumber(day) >= 1 && day <= dayKey(new Date());
}

// Only today's daily is playable; past days open read-only.
export function dailyTarget(day: string): RunTarget {
  const isToday = day === dayKey(new Date());
  return {
    id: dailyRunId(day),
    mode: "daily",
    packId: null,
    day,
    title: threadTitleOf("daily", undefined, day),
    isLocked: !isToday,
  };
}

export function unlimitedTarget(runId: string, packId: string | null): RunTarget {
  const stored = readRun(runId);
  return {
    id: runId,
    mode: "unlimited",
    packId,
    day: stored?.day ?? dayKey(new Date()),
    title: stored?.title ?? "Unlimited run",
    isLocked: stored?.phase === "finished",
  };
}
