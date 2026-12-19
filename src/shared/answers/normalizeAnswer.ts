const OPTIONAL_WORDS = new Set([
  "the",
  "discord",
  "discords",
  "plugin",
  "plugins",
  "bot",
  "theme",
  "badge",
  "feature",
  "activity",
  "command",
]);

export function normalizeAnswer(text: string): string {
  return text
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replaceAll("&", "and")
    .replaceAll("+", "plus")
    .replaceAll("#", "sharp")
    .replace(/[^a-z0-9]/g, "");
}

export function normalizeWithoutOptionalWords(text: string): string {
  const words = text
    .toLowerCase()
    .split(/[\s_\-./:]+/)
    .filter((word) => word !== "" && !OPTIONAL_WORDS.has(word.replace(/[^a-z0-9]/g, "")));
  return normalizeAnswer(words.join(" "));
}
