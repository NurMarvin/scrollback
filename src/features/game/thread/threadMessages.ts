import type { APIContainerComponent, APIMessage } from "discord-mana";

import type { Bank, HistoryEvent, Prompt } from "@/shared/bank/bankTypes";
import { eventAtOrBefore } from "@/shared/bank/eventAtOrBefore";
import { buttonRow, COMPONENTS_V2 } from "@/shared/chat/components";
import { apiUser, PEOPLE } from "@/shared/chat/people";
import { tierRoleId } from "@/shared/chat/tierRoles";
import {
  maxPoints,
  type Miss,
  pointsAfter,
  type PromptResult,
  type Run,
} from "@/shared/run/runState";
import { dateAtDepth } from "@/shared/run/scrollDepth";
import { type Tier, tierInfo } from "@/shared/tiers";

import { askCard, introCard, resultCard, revealCard } from "./threadCards";

export type ThreadContext = {
  run: Run | null;
  bank: Bank;
  events: readonly HistoryEvent[];
  now: Date;
  intro: string;
  canStart: boolean;
  summary: string;
  countedPoints: number;
};

const EPHEMERAL = 64;
const REPLY = 19;

function idOf(position: number, slot: number): string {
  return String(10_000 + position * 100 + slot);
}

function botMessage(id: string, fields: Partial<APIMessage>): APIMessage {
  return {
    id,
    channel_id: "2",
    type: 0,
    content: "",
    timestamp: new Date().toISOString(),
    edited_timestamp: null,
    author: apiUser(PEOPLE.flake),
    ...fields,
  };
}

function cardMessage(id: string, card: APIContainerComponent, fields: Partial<APIMessage> = {}) {
  return botMessage(id, { ...fields, flags: COMPONENTS_V2, components: [card] });
}

function userMessage(id: string, content: string, tier: Tier): APIMessage {
  return botMessage(id, {
    author: apiUser(PEOPLE.you),
    content,
    member: { roles: tier > 0 ? [tierRoleId(tier)] : [] },
  });
}

function replyFields(target: APIMessage): Partial<APIMessage> {
  return {
    type: REPLY,
    message_reference: { message_id: target.id, channel_id: target.channel_id },
    referenced_message: target,
  };
}

function bestTierBefore(run: Run, position: number): Tier {
  return run.results
    .slice(0, position + 1)
    .reduce<Tier>((best, result) => (result.tier > best ? result.tier : best), 0);
}

type MissList = {
  misses: readonly Miss[];
  position: number;
  tier: Tier;
  prompt: Prompt;
  isAsking: boolean;
};

const CROSS = { count: 1, me: false, emoji: { id: null, name: "❌" } };

function suggestionReply(list: MissList, said: APIMessage, miss: Miss, index: number) {
  const name = list.prompt.answers[miss.suggestion ?? -1]?.name ?? "";
  const isOpen = list.isAsking && index === list.misses.length - 1;
  const buttons = buttonRow(
    { id: "suggestion-yes", label: "Yes", style: 3 },
    { id: "suggestion-no", label: "No", style: 2 },
  );
  return botMessage(idOf(list.position, 2 + index * 2), {
    ...replyFields(said),
    content: isOpen ? `Did you mean **${name}**?` : `Did you mean **${name}**? Not answered.`,
    flags: EPHEMERAL,
    components: isOpen ? [buttons] : [],
  });
}

function missMessages(list: MissList): APIMessage[] {
  return list.misses.flatMap((miss, index) => {
    const said = userMessage(idOf(list.position, 1 + index * 2), miss.guess, list.tier);
    if (miss.suggestion !== undefined) return [said, suggestionReply(list, said, miss, index)];
    if (!miss.isAmbiguous) return [{ ...said, reactions: [CROSS] }];
    const content = `**${miss.guess}** is close to more than one answer. Type more of the name.`;
    const hint = botMessage(idOf(list.position, 2 + index * 2), { ...replyFields(said), content });
    return [said, { ...hint, flags: EPHEMERAL }];
  });
}

type Settled = {
  run: Run;
  position: number;
  prompt: Prompt;
  result: PromptResult;
  ask: APIMessage;
};

function reachedOf(context: ThreadContext, run: Run, position: number) {
  const date = dateAtDepth(pointsAfter(run, position) / maxPoints(run), context.now);
  return { date, event: eventAtOrBefore(context.events, date) };
}

function settledMessages(context: ThreadContext, settled: Settled): APIMessage[] {
  const { run, position, prompt, result, ask } = settled;
  const said =
    result.guess === ""
      ? null
      : userMessage(idOf(position, 90), result.guess, bestTierBefore(run, position));
  const isCurrent = position === run.position && run.phase === "revealed";
  const label = position + 1 >= run.promptIds.length ? "See results" : "Next prompt";
  const card = revealCard({
    prompt,
    result,
    shownPoints: isCurrent ? context.countedPoints : tierInfo(result.tier).points,
    reached: result.tier > 0 ? reachedOf(context, run, position) : null,
    next: isCurrent ? { id: "next", label, style: 1 } : null,
  });
  const reveal = cardMessage(idOf(position, 91), card, replyFields(said ?? ask));
  return said ? [said, reveal] : [reveal];
}

function promptMessages(context: ThreadContext, run: Run, position: number): APIMessage[] {
  const prompt = context.bank.prompts.get(run.promptIds[position] ?? "");
  if (prompt === undefined) return [];
  const result = run.results[position];
  const isAsking = position === run.position && run.phase === "asking";
  const label = `${position + 1} of ${run.promptIds.length} · ${prompt.packName}`;
  const ask = cardMessage(idOf(position, 0), askCard(prompt, label, isAsking));
  const misses = missMessages({
    misses: result?.misses ?? run.misses,
    position,
    tier: bestTierBefore(run, position - 1),
    prompt,
    isAsking,
  });
  if (result === undefined) return [ask, ...misses];
  return [ask, ...misses, ...settledMessages(context, { run, position, prompt, result, ask })];
}

function resultMessage(context: ThreadContext, run: Run): APIMessage {
  const lines = run.results.map((result, position) => {
    const prompt = context.bank.prompts.get(run.promptIds[position] ?? "");
    const answer = result.answerIndex === null ? null : prompt?.answers[result.answerIndex];
    return {
      prompt: prompt?.prompt ?? "Prompt",
      answer: answer?.name ?? "No answer",
      tier: result.tier,
    };
  });
  const again = run.mode === "daily" ? "Play unlimited" : "Play again";
  return cardMessage(idOf(99, 0), resultCard(context.summary, lines, again));
}

export function threadMessages(context: ThreadContext): APIMessage[] {
  const { run } = context;
  if (run === null) return [cardMessage(idOf(0, 99), introCard(context.intro, context.canStart))];
  const asked = run.promptIds.slice(0, run.position + 1);
  const messages = asked.flatMap((_unused, position) => promptMessages(context, run, position));
  return run.phase === "finished" ? [...messages, resultMessage(context, run)] : messages;
}
