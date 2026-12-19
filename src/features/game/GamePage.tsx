import { useRef, useState } from "react";

import { useBank, useTimeline } from "@/shared/bank/useBank";
import { monthYear } from "@/shared/localDate";
import { dateAtDepth, depthOf } from "@/shared/run/scrollDepth";
import { useCountUp } from "@/shared/motion/useCountUp";

import { Composer, type ComposerHandle } from "./Composer";
import styles from "./GamePage.module.css";
import { HistoryPane } from "./history/HistoryPane";
import { RunThread } from "./RunThread";
import { introText, revealOf, summaryOf } from "./runCopy";
import { threadMessages } from "./thread/threadMessages";
import { useGameActions } from "./useGameActions";
import { type RunTarget, useRun } from "./useRun";

type GamePageProps = { target: RunTarget };

function useThreadContext(game: ReturnType<typeof useRun>, intro: string, now: Date) {
  const reveal = revealOf(game.run);
  const depth = depthOf(game.run);
  return {
    reveal,
    reachedDate: depth > 0 ? dateAtDepth(depth, now) : null,
    historyState:
      game.run?.phase === "revealed" || game.run?.phase === "finished" ? "shown" : "hidden",
    context: {
      run: game.run,
      bank: useBank(),
      events: useTimeline(),
      now,
      intro,
      canStart: !game.isLocked,
      countedPoints: useCountUp(reveal.points, reveal.key),
    },
  };
}

export function GamePage({ target }: GamePageProps) {
  const bank = useBank();
  const [now] = useState(() => new Date());
  const [view, setView] = useState<"thread" | "history">("thread");
  const inputRef = useRef<ComposerHandle>(null);
  const pack = bank.packs.find((candidate) => candidate.id === target.packId);
  const game = useRun(target, bank);
  const actions = useGameActions({ game, target, pack, onShowHistory: () => setView("history") });
  const title = target.mode === "daily" ? target.title : (game.run?.title ?? target.title);
  const intro = introText(target.mode, pack, target.day);
  const { reveal, reachedDate, historyState, context } = useThreadContext(game, intro, now);
  return (
    <div className={styles.page} data-view={view} data-history={historyState}>
      <RunThread
        title={title}
        run={game.run}
        messages={threadMessages({ ...context, summary: summaryOf(game.run) })}
        depthLabel={reachedDate ? monthYear(reachedDate) : "Today"}
        isSnowflake={reveal.isSnowflake}
        onAction={(action) => {
          actions.onAction(action);
          if (action !== "history") inputRef.current?.focus();
        }}
        footer={
          <Composer
            ref={inputRef}
            run={game.run}
            prompt={game.prompt}
            mode={target.mode}
            isLocked={game.isLocked}
            threadName={title}
            secondsLeft={game.secondsLeft}
            onGuess={game.guess}
            onIdleEnter={actions.onIdleEnter}
          />
        }
      />
      <HistoryPane
        channelName="timeline"
        reachedDate={reachedDate}
        revealKey={reveal.key}
        drama={reveal.tier}
        onBack={() => setView("thread")}
      />
    </div>
  );
}
