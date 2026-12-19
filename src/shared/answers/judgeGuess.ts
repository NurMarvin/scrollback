import { editDistance } from "./editDistance";
import { normalizeAnswer, normalizeWithoutOptionalWords } from "./normalizeAnswer";

type Named = { name: string; aliases?: string[] };

export type Verdict =
  | { kind: "accepted"; index: number }
  | { kind: "ambiguous" }
  | { kind: "suggested"; index: number }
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
      const exact = normalizeAnswer(name);
      const loose = normalizeWithoutOptionalWords(name);
      addKey(index.exact, exact, position);
      // "discord.me" without its optional word is just "me"; too short to accept on its own.
      if (loose.length >= 4 || loose === exact) addKey(index.loose, loose, position);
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

type Candidate = { score: number; position: number };

// A guess that starts a name or sits inside one ranks above a guess that is only spelled close.
function scoreKey(guess: string, key: string): number | null {
  if (guess.length >= 3 && key.startsWith(guess)) return (key.length - guess.length) / 100;
  if ((guess.length >= 4 && key.includes(guess)) || (key.length >= 4 && guess.includes(key))) {
    return 1 + Math.abs(key.length - guess.length) / 100;
  }
  const limit = Math.min(4, Math.max(1, Math.floor(Math.max(guess.length, key.length) * 0.34)));
  const distance = editDistance(guess, key, limit);
  return distance <= limit ? 2 + distance : null;
}

function bestCandidate(keys: Map<string, Set<number>>, guess: string, best: Candidate | null) {
  let found = best;
  for (const [key, positions] of keys) {
    const score = scoreKey(guess, key);
    if (score === null) continue;
    for (const position of positions) {
      const isBetter =
        found === null ||
        score < found.score ||
        (score === found.score && position < found.position);
      if (isBetter) found = { score, position };
    }
  }
  return found;
}

function suggest(index: AnswerIndex, guess: string): Verdict {
  const exactGuess = normalizeAnswer(guess);
  if (exactGuess.length < 3) return { kind: "rejected" };
  const fromExact = bestCandidate(index.exact, exactGuess, null);
  const best = bestCandidate(index.loose, normalizeWithoutOptionalWords(guess), fromExact);
  return best === null ? { kind: "rejected" } : { kind: "suggested", index: best.position };
}

export function judgeGuess(answers: readonly Named[], guess: string): Verdict {
  const exactGuess = normalizeAnswer(guess);
  if (exactGuess === "") return { kind: "empty" };
  const index = indexAnswers(answers);
  const exact = onlyOne(index.exact.get(exactGuess));
  if (exact !== null) return { kind: "accepted", index: exact };
  const loose = onlyOne(index.loose.get(normalizeWithoutOptionalWords(guess)));
  if (loose !== null) return { kind: "accepted", index: loose };
  const typo = closest(index.exact, exactGuess);
  return typo.kind === "rejected" ? suggest(index, guess) : typo;
}
