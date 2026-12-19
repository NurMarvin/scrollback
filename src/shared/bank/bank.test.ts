import { describe, expect, test } from "vitest";

import { judgeGuess } from "@/shared/answers/judgeGuess";
import { normalizeAnswer } from "@/shared/answers/normalizeAnswer";
import type { HistoryEvent, PackFile, Prompt } from "@/shared/bank/bankTypes";
import { buildBank } from "@/shared/bank/loadBank";

import timeline from "./timeline.json";

const files = Object.entries(
  import.meta.glob<PackFile>("./packs/*.json", { import: "default", eager: true }),
);
const bank = buildBank(files);
const prompts = [...bank.prompts.values()];
const posters = new Set(["discord", "datamining", "mods", "dev", "drama", "community"]);

function giveaways(text: string, answers: Prompt["answers"]): string[] {
  const words = text.split(/\s+/).filter((word) => word !== "");
  return words.flatMap((_word, start) =>
    words.slice(start, start + 5).flatMap((_end, length) => {
      const span = words.slice(start, start + length + 1).join(" ");
      const verdict = judgeGuess(answers, span);
      return verdict.kind === "accepted" ? [`${span} -> ${answers[verdict.index]?.name}`] : [];
    }),
  );
}

function collisions(names: string[][]): string[] {
  const owner = new Map<string, number>();
  const clashes: string[] = [];
  names.forEach((group, index) => {
    for (const key of new Set(group.map(normalizeAnswer))) {
      const first = owner.get(key);
      if (first !== undefined && first !== index) clashes.push(key);
      owner.set(key, index);
    }
  });
  return clashes;
}

describe("answer bank", () => {
  test("has a unique id for every prompt", () => {
    const total = bank.packs.reduce((sum, pack) => sum + pack.prompts.length, 0);
    expect(bank.prompts.size).toBe(total);
  });

  test.each(prompts.map((prompt) => [prompt.id, prompt] as const))(
    "%s is playable",
    (_id, prompt) => {
      expect(prompt.prompt.trim()).not.toBe("");
      expect(prompt.answers.length).toBeGreaterThanOrEqual(30);
      expect(prompt.answers.filter((answer) => answer.tier === 1).length).toBeGreaterThanOrEqual(3);
      expect(prompt.answers.every((answer) => [1, 2, 3, 4, 5, 6].includes(answer.tier))).toBe(true);
      expect(prompt.answers.some((answer) => answer.tier === 6)).toBe(true);
      expect(prompt.answers.every((answer) => normalizeAnswer(answer.name) !== "")).toBe(true);
      expect(
        collisions(prompt.answers.map((answer) => [answer.name, ...(answer.aliases ?? [])])),
      ).toEqual([]);
    },
  );

  test("no prompt or hint names one of its answers", () => {
    const leaks = prompts.flatMap((prompt) =>
      [prompt.prompt, prompt.hint ?? ""].flatMap((text) =>
        giveaways(text, prompt.answers).map((leak) => `${prompt.id}: ${leak}`),
      ),
    );
    expect(leaks).toEqual([]);
  });
});

describe("timeline", () => {
  const events = timeline.events as HistoryEvent[];

  test("dates every event with a real day", () => {
    expect(events.filter((event) => Number.isNaN(Date.parse(event.date)))).toEqual([]);
  });

  test("posts every event as a known poster", () => {
    expect(events.filter((event) => !posters.has(event.by))).toEqual([]);
  });
});
