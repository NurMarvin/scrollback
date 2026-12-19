import type { HistoryEvent } from "@/shared/bank/bankTypes";
import { dayKey } from "@/shared/localDate";

export function eventAtOrBefore(
  events: readonly HistoryEvent[],
  date: Date,
): HistoryEvent | undefined {
  const key = dayKey(date);
  return events.findLast((event) => event.date <= key) ?? events[0];
}
