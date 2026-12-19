import type { APIContainerComponent } from "discord-mana";

import type { Answer, HistoryEvent, Prompt } from "@/shared/bank/bankTypes";
import {
  buttonRow,
  type ButtonSpec,
  collapsible,
  container,
  divider,
  textBlock,
} from "@/shared/chat/components";
import { tierRoleId } from "@/shared/chat/tierRoles";
import { monthYear } from "@/shared/localDate";
import { hashText, seededRandom, shuffled } from "@/shared/random";
import type { PromptResult } from "@/shared/run/runState";
import { type Tier, tierInfo } from "@/shared/tiers";

const BLURPLE = 0x58_65_f2;

export type Reveal = {
  prompt: Prompt;
  result: PromptResult;
  shownPoints: number;
  reached: { date: Date; event: HistoryEvent | undefined } | null;
  next: ButtonSpec | null;
};

export type ResultLine = { prompt: string; answer: string; tier: Tier };

function tierTag(tier: Tier): string {
  return `${tierInfo(tier).square} <@&${tierRoleId(tier)}>`;
}

function answerLine(answer: Answer): string {
  const fact = answer.fact ? `\n-# ${answer.fact}` : "";
  return `${tierInfo(answer.tier).square} **${answer.name}** <@&${tierRoleId(answer.tier)}>${fact}`;
}

function rarerAnswers(prompt: Prompt, tier: Tier): Answer[] {
  const better = prompt.answers.filter((answer) => answer.tier > tier);
  const gems = better.filter((answer) => answer.tier === 6).slice(0, 1);
  const others = better.filter((answer) => !gems.includes(answer));
  return [...gems, ...shuffled(others, seededRandom(hashText(prompt.id)))].slice(0, 3);
}

function spread(prompt: Prompt): Answer[] {
  const byTier = prompt.answers.toSorted((left, right) => left.tier - right.tier);
  const picks = [byTier[0], byTier[Math.floor(byTier.length / 2)], byTier.at(-1)];
  return [...new Set(picks.filter((answer) => answer !== undefined))];
}

export function introCard(intro: string, canStart: boolean): APIContainerComponent {
  const rules = { id: "rules", label: "How scoring works", style: 2 } as const;
  const buttons = canStart
    ? buttonRow({ id: "start", label: "Start", style: 1 }, rules)
    : buttonRow(rules);
  return container(BLURPLE, [textBlock(intro), buttons]);
}

export function askCard(prompt: Prompt, label: string, isAsking: boolean): APIContainerComponent {
  const hint = prompt.hint ?? `${prompt.answers.length} answers count. The rarer, the deeper.`;
  const pass = isAsking ? [buttonRow({ id: "pass", label: "Pass", style: 2 })] : [];
  return container(BLURPLE, [textBlock(`-# ${label}\n## ${prompt.prompt}\n${hint}`), ...pass]);
}

function reachedBlock(reached: NonNullable<Reveal["reached"]>) {
  const quote = reached.event ? `\n> ${reached.event.text}` : "";
  return textBlock(`-# Scrolled back to **${monthYear(reached.date)}**${quote}`);
}

export function revealCard(reveal: Reveal): APIContainerComponent {
  const { prompt, result, shownPoints, reached, next } = reveal;
  const answer = result.answerIndex === null ? undefined : prompt.answers[result.answerIndex];
  const info = tierInfo(result.tier);
  const others = answer ? rarerAnswers(prompt, result.tier) : spread(prompt);
  const heading = answer
    ? `### ${info.square} ${answer.name}\n${tierTag(result.tier)} **+${shownPoints}**\n${answer.fact ?? info.meaning}`
    : `### ${info.square} No answer\n**+0** · ${info.meaning}`;
  const listLabel = answer
    ? `${others.length} rarer ${others.length === 1 ? "answer" : "answers"}`
    : "You could have said";
  return container(info.color, [
    textBlock(heading),
    ...(reached ? [divider(), reachedBlock(reached)] : []),
    others.length > 0
      ? collapsible(listLabel, [textBlock(others.map(answerLine).join("\n"))])
      : textBlock("-# Nothing rarer. That's the deepest answer on the list."),
    textBlock(`-# ${prompt.answers.length} answers count`),
    ...(next ? [buttonRow(next)] : []),
  ]);
}

export function resultCard(summary: string, lines: ResultLine[], again: string) {
  const rows = lines.map(
    (line) =>
      `${tierInfo(line.tier).square} **${line.answer}** <@&${tierRoleId(line.tier)}> **+${tierInfo(line.tier).points}**\n-# ${line.prompt}`,
  );
  return container(0xa5_ad_ff, [
    textBlock(`## Run complete\n${summary}`),
    divider(),
    textBlock(rows.join("\n")),
    buttonRow(
      { id: "copy", label: "Copy result", style: 2 },
      { id: "again", label: again, style: 1 },
    ),
  ]);
}
