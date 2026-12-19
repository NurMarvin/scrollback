import { editDistance } from "./editDistance";
import { normalizeAnswer, normalizeWithoutOptionalWords } from "./normalizeAnswer";

type Named = { name: string; aliases?: string[] };

export type Verdict =
  | { kind: "accepted"; index: number }
  | { kind: "ambiguous" }
  | { kind: "rejected" }
  | { kind: "empty" };

type AnswerIndex = { exact: Map<string, Set<number>>; loose: Map<string, Set<number>> };

const indexes = new WeakMap<readonly Named[], AnswerIndex>();

function indexAnswers(answers: readonly Named[]): AnswerIndex {
  const known = indexes.get(answers);
  if (known) return known;
  const index: AnswerIndex = { exact: new Map(), loose: new Map() };
  answers.forEach((answer, position) => {
    for (const name of [answer.name, ...(answer.aliases ?? [])]) {
      addKey(index.exact, normalizeAnswer(name), position);
      addKey(index.loose, normalizeWithoutOptionalWords(name), position);
    }
  });
  indexes.set(answers, index);
  return index;
}

function addKey(map: Map<string, Set<number>>, key: string, position: number) {
  if (key === "") return;
  const positions = map.get(key) ?? new Set<number>();
  positions.add(position);
  map.set(key, positions);
}

function onlyOne(positions: Set<number> | undefined): number | null {
  return positions?.size === 1 ? ([...positions][0] ?? null) : null;
}

function typoLimit(length: number): number {
  if (length >= 9) return 2;
  return length >= 5 ? 1 : 0;
}

function closest(exact: Map<string, Set<number>>, guess: string): Verdict {
  const limit = typoLimit(guess.length);
  if (limit === 0) return { kind: "rejected" };
  let best = limit + 1;
  let found = new Set<number>();
  for (const [key, positions] of exact) {
    if (key.length < 5) continue;
    const distance = editDistance(guess, key, limit);
    if (distance < best) {
      best = distance;
      found = new Set(positions);
    } else if (distance === best) {
      for (const position of positions) found.add(position);
    }
  }
  if (best > limit) return { kind: "rejected" };
  const index = onlyOne(found);
  return index === null ? { kind: "ambiguous" } : { kind: "accepted", index };
}

export function judgeGuess(answers: readonly Named[], guess: string): Verdict {
  const exactGuess = normalizeAnswer(guess);
  if (exactGuess === "") return { kind: "empty" };
  const index = indexAnswers(answers);
  const exact = onlyOne(index.exact.get(exactGuess));
  if (exact !== null) return { kind: "accepted", index: exact };
  const loose = onlyOne(index.loose.get(normalizeWithoutOptionalWords(guess)));
  if (loose !== null) return { kind: "accepted", index: loose };
  return closest(index.exact, exactGuess);
}
