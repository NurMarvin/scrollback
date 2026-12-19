import { describe, expect, test } from "vitest";

import { judgeGuess } from "./judgeGuess";

const plugins = [
  { name: "MessageLogger", aliases: ["msglogger"] },
  { name: "ShowHiddenChannels" },
  { name: "NoTrack" },
  { name: "FakeNitro" },
  { name: "C#" },
  { name: "C" },
];

describe("judgeGuess", () => {
  test("accepts any spelling of a name regardless of case, spaces and punctuation", () => {
    expect(judgeGuess(plugins, "message logger")).toEqual({ kind: "accepted", index: 0 });
    expect(judgeGuess(plugins, "Show-Hidden-Channels")).toEqual({ kind: "accepted", index: 1 });
  });

  test("accepts listed aliases", () => {
    expect(judgeGuess(plugins, "MsgLogger")).toEqual({ kind: "accepted", index: 0 });
  });

  test("ignores optional words like plugin and discord", () => {
    expect(judgeGuess(plugins, "the NoTrack plugin")).toEqual({ kind: "accepted", index: 2 });
  });

  test("forgives a typo in a longer name", () => {
    expect(judgeGuess(plugins, "MesageLogger")).toEqual({ kind: "accepted", index: 0 });
    expect(judgeGuess(plugins, "FakeNirto")).toEqual({ kind: "accepted", index: 3 });
  });

  test("never forgives typos in short names", () => {
    expect(judgeGuess(plugins, "NoTrak")).toEqual({ kind: "accepted", index: 2 });
    expect(judgeGuess(plugins, "D")).toEqual({ kind: "rejected" });
  });

  test("keeps C sharp apart from C", () => {
    expect(judgeGuess(plugins, "C#")).toEqual({ kind: "accepted", index: 4 });
    expect(judgeGuess(plugins, "c")).toEqual({ kind: "accepted", index: 5 });
  });

  test("rejects names that are not on the list", () => {
    expect(judgeGuess(plugins, "BetterFolders")).toEqual({ kind: "rejected" });
  });

  test("treats blank input as empty", () => {
    expect(judgeGuess(plugins, "  !! ")).toEqual({ kind: "empty" });
  });

  test("suggests the answer a guess starts or sits inside", () => {
    expect(judgeGuess(plugins, "ShowHidden")).toEqual({ kind: "suggested", index: 1 });
    expect(judgeGuess(plugins, "logger")).toEqual({ kind: "suggested", index: 0 });
  });

  test("suggests an answer that is spelled close but not close enough to accept", () => {
    expect(judgeGuess(plugins, "FakeNitor Pro")).toEqual({ kind: "suggested", index: 3 });
  });

  test("does not accept a name cut short by dropping optional words", () => {
    const sites = [{ name: "discord.me" }, { name: "Red-DiscordBot" }];
    expect(judgeGuess(sites, "me")).toEqual({ kind: "rejected" });
    expect(judgeGuess(sites, "discord.me")).toEqual({ kind: "accepted", index: 0 });
    expect(judgeGuess(sites, "red")).toEqual({ kind: "suggested", index: 1 });
  });

  test("never suggests from fewer than three letters", () => {
    expect(judgeGuess(plugins, "Sh")).toEqual({ kind: "rejected" });
  });

  test("calls a typo that sits between two answers ambiguous", () => {
    const close = [{ name: "Shelter" }, { name: "Shelteo" }];
    expect(judgeGuess(close, "Sheltex")).toEqual({ kind: "ambiguous" });
  });
});
