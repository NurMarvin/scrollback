import { useSyncExternalStore } from "react";

import { dayKey, previousDay } from "@/shared/localDate";
import { readStored, writeStored } from "@/shared/storage";
import type { Tier } from "@/shared/tiers";

export type Stats = {
  runs: number;
  points: number;
  best: number;
  tierCounts: number[];
  dailyDays: string[];
};

const STATS_KEY = "scrollback:stats";

const changed = new EventTarget();

function subscribe(onChange: () => void): () => void {
  changed.addEventListener("change", onChange);
  return () => changed.removeEventListener("change", onChange);
}

function snapshot(): string {
  return JSON.stringify(readStats());
}

export function useStats(): Stats {
  const text = useSyncExternalStore(subscribe, snapshot);
  return JSON.parse(text) as Stats;
}

function readStats(): Stats {
  return readStored<Stats>(STATS_KEY, {
    runs: 0,
    points: 0,
    best: 0,
    tierCounts: [0, 0, 0, 0, 0, 0, 0],
    dailyDays: [],
  });
}

export function recordRun(tiers: Tier[], points: number, dailyDay: string | null) {
  const stats = readStats();
  stats.runs += 1;
  stats.points += points;
  stats.best = Math.max(stats.best, points);
  for (const tier of tiers) stats.tierCounts[tier] = (stats.tierCounts[tier] ?? 0) + 1;
  if (dailyDay !== null && !stats.dailyDays.includes(dailyDay)) stats.dailyDays.push(dailyDay);
  writeStored(STATS_KEY, stats);
  changed.dispatchEvent(new Event("change"));
}

export function dailyStreak(days: readonly string[], today: Date): number {
  const played = new Set(days);
  let day = played.has(dayKey(today)) ? today : previousDay(today);
  let streak = 0;
  while (played.has(dayKey(day))) {
    streak += 1;
    day = previousDay(day);
  }
  return streak;
}
