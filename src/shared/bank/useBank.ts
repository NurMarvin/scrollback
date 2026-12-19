import { use } from "react";

import type { Bank, HistoryEvent } from "@/shared/bank/bankTypes";
import { loadBank, loadTimeline } from "@/shared/bank/loadBank";

let bank: Promise<Bank> | null = null;
let timeline: Promise<HistoryEvent[]> | null = null;

export function useBank(): Bank {
  bank ??= loadBank();
  return use(bank);
}

export function useTimeline(): HistoryEvent[] {
  timeline ??= loadTimeline();
  return use(timeline);
}
