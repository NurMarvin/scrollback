import type { APIMessage } from "discord-mana";

import type { HistoryEvent } from "@/shared/bank/bankTypes";
import { dateOfKey } from "@/shared/localDate";

import { modPersonFor } from "@/shared/chat/modAccounts";
import { apiUser, PEOPLE, type Person } from "@/shared/chat/people";

export type HistoryMonth = { key: string; label: string; messages: APIMessage[] };

export function monthKeyOf(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
}

function authorOf(event: HistoryEvent): Person {
  if (event.by === "mods") return modPersonFor(event.text) ?? PEOPLE.mods;
  return PEOPLE[event.by];
}

function eventMessage(event: HistoryEvent, index: number): APIMessage {
  const date = dateOfKey(event.date);
  date.setHours(12);
  return {
    id: String(500_000 + index),
    channel_id: "1",
    type: 0,
    content: event.text,
    timestamp: date.toISOString(),
    edited_timestamp: null,
    author: apiUser(authorOf(event)),
  };
}

export function groupByMonth(events: readonly HistoryEvent[]): HistoryMonth[] {
  const months = new Map<string, HistoryMonth>();
  events.forEach((event, index) => {
    const date = dateOfKey(event.date);
    const key = monthKeyOf(date);
    const month = months.get(key) ?? {
      key,
      label: date.toLocaleDateString("en-US", { month: "long", year: "numeric" }),
      messages: [],
    };
    month.messages.push(eventMessage(event, index));
    months.set(key, month);
  });
  return [...months.values()];
}

export function monthAtOrBefore(
  months: readonly HistoryMonth[],
  key: string,
): HistoryMonth | undefined {
  return months.findLast((month) => month.key <= key) ?? months[0];
}
