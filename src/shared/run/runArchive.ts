import { useSyncExternalStore } from "react";

import type { Bank } from "@/shared/bank/bankTypes";
import { readStored, writeStored } from "@/shared/storage";
import type { Tier } from "@/shared/tiers";

import { type Run, totalPoints } from "./runState";

type PostLine = { prompt: string; answer: string; tier: Tier };

// A forum post is saved apart from its run, with the prompt and answer text copied in, so past
// runs still read correctly after the answer bank changes.
export type RunPost = {
  id: string;
  title: string;
  mode: Run["mode"];
  packId: string | null;
  day: string;
  phase: Run["phase"];
  promptCount: number;
  startedAt: number;
  updatedAt: number;
  points: number;
  lines: PostLine[];
};

const POSTS_KEY = "scrollback:v3:posts";
const KEPT_POSTS = 60;
const changed = new EventTarget();

function runKey(id: string): string {
  return `scrollback:v3:run:${id}`;
}

export function readRun(id: string): Run | null {
  return readStored<Run | null>(runKey(id), null);
}

function readPosts(): RunPost[] {
  return readStored<RunPost[]>(POSTS_KEY, []);
}

function postOf(run: Run, bank: Bank, now: number): RunPost {
  const lines = run.results.map((result, position) => {
    const prompt = bank.prompts.get(run.promptIds[position] ?? "");
    const answer = result.answerIndex === null ? null : prompt?.answers[result.answerIndex];
    return { prompt: prompt?.prompt ?? "", answer: answer?.name ?? "", tier: result.tier };
  });
  return {
    id: run.id,
    title: run.title,
    mode: run.mode,
    packId: run.packId,
    day: run.day,
    phase: run.phase,
    promptCount: run.promptIds.length,
    startedAt: run.startedAt,
    updatedAt: now,
    points: totalPoints(run),
    lines,
  };
}

export function saveRun(run: Run, bank: Bank, now: number) {
  writeStored(runKey(run.id), run);
  const others = readPosts().filter((post) => post.id !== run.id);
  const posts = [postOf(run, bank, now), ...others].toSorted(
    (left, right) => right.updatedAt - left.updatedAt,
  );
  for (const dropped of posts.slice(KEPT_POSTS)) localStorage.removeItem(runKey(dropped.id));
  writeStored(POSTS_KEY, posts.slice(0, KEPT_POSTS));
  changed.dispatchEvent(new Event("change"));
}

function subscribe(onChange: () => void): () => void {
  changed.addEventListener("change", onChange);
  return () => changed.removeEventListener("change", onChange);
}

export function usePosts(): RunPost[] {
  const text = useSyncExternalStore(subscribe, () => localStorage.getItem(POSTS_KEY) ?? "[]");
  return JSON.parse(text) as RunPost[];
}
