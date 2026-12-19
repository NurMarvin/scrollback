import { showToast } from "discord-mana";
import { useNavigate } from "@tanstack/react-router";

import type { Pack } from "@/shared/bank/bankTypes";
import { pendingSuggestion } from "@/shared/run/runState";
import { shareText } from "@/shared/run/shareText";
import { threadTitleOf } from "@/shared/run/threadTitle";
import { useStartRun } from "@/shared/run/useStartRun";

import type { RunTarget, useRun } from "./useRun";

type Game = ReturnType<typeof useRun>;

type ActionContext = {
  game: Game;
  target: RunTarget;
  pack: Pack | undefined;
  onShowHistory: () => void;
};

export function useGameActions({ game, target, pack, onShowHistory }: ActionContext) {
  const navigate = useNavigate();
  const startRun = useStartRun();
  const nextPack = target.mode === "daily" ? undefined : pack;
  const playAgain = () =>
    startRun({
      mode: "unlimited",
      packId: nextPack?.id ?? null,
      title: threadTitleOf("unlimited", nextPack, ""),
    });
  const handlers: Record<string, () => unknown> = {
    start: game.start,
    pass: game.pass,
    next: game.next,
    "suggestion-yes": () => game.answerSuggestion(true),
    "suggestion-no": () => game.answerSuggestion(false),
    history: onShowHistory,
    again: playAgain,
    rules: () => navigate({ to: "/how-to-play" }),
    copy: async () => {
      if (game.run === null) return;
      await navigator.clipboard.writeText(
        shareText(game.run, {
          packName: pack?.name ?? null,
          now: new Date(),
          origin: window.location.origin,
        }),
      );
      showToast({ variant: "success", text: "Copied to clipboard!" });
    },
  };
  const onIdleEnter = () => {
    if (game.run === null) return game.start();
    if (game.run.phase === "revealed") return game.next();
    if (pendingSuggestion(game.run) !== null) return game.answerSuggestion(true);
    if (game.run.phase === "finished" && target.mode !== "daily") return playAgain();
  };
  return { onAction: (action: string) => handlers[action]?.(), onIdleEnter };
}
