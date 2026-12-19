import { type APIMessage, ClockIcon, ScrollerAuto, ThreadIcon, ThreadWelcome } from "discord-mana";
import { type ReactNode, useLayoutEffect, useRef } from "react";

import { ChannelHeader } from "@/shared/layout/ChannelHeader";
import { ChannelMessages } from "@/shared/layout/ChannelMessages";
import { RollingText } from "@/shared/motion/RollingText";
import { playSnowflakeBurst } from "@/shared/motion/snowflakeBurst";
import { useEntrances } from "@/shared/motion/useEntrances";
import { usePlayOnChange } from "@/shared/motion/usePlayOnChange";
import type { Run } from "@/shared/run/runState";
import { tierColorCss } from "@/shared/tiers";

import styles from "./RunThread.module.css";

type RunThreadProps = {
  title: string;
  run: Run | null;
  messages: readonly APIMessage[];
  depthLabel: string;
  isSnowflake: boolean;
  onAction: (action: string) => void;
  footer: ReactNode;
};

const SQUARE_POP: Keyframe[] = [
  { transform: "scale(0.2) rotate(-20deg)" },
  { transform: "scale(1.5)", offset: 0.6 },
  { transform: "none" },
];

function ResultSquares({ run }: { run: Run | null }) {
  const squaresRef = useRef<HTMLSpanElement>(null);
  const filled = run?.results.length ?? 0;
  usePlayOnChange(squaresRef, filled, (element) =>
    element.children[filled - 1]?.animate(SQUARE_POP, { duration: 420, easing: "ease-out" }),
  );
  const slots = run?.promptIds ?? Array.from({ length: 7 }, (_unused, index) => String(index));
  return (
    <span
      ref={squaresRef}
      className={styles.squares}
      aria-label={`${run?.results.length ?? 0} of ${slots.length} answered`}
    >
      {slots.map((id, position) => {
        const result = run?.results[position];
        return (
          <span
            key={id}
            className={result ? styles.square : styles.emptySquare}
            style={result ? { background: tierColorCss(result.tier) } : undefined}
          />
        );
      })}
    </span>
  );
}

export function RunThread(props: RunThreadProps) {
  const { title, run, messages, depthLabel, isSnowflake, onAction, footer } = props;
  const scrollerRef = useRef<HTMLDivElement>(null);
  const threadRef = useRef<HTMLElement>(null);
  useEntrances(
    scrollerRef,
    messages.map((message) => message.id),
    () => isSnowflake && threadRef.current && playSnowflakeBurst(threadRef.current),
  );
  const lastMessageId = messages.at(-1)?.id;
  useLayoutEffect(() => {
    const scroller = scrollerRef.current;
    if (scroller === null || lastMessageId === undefined) return;
    scroller.scrollTo({ top: scroller.scrollHeight, behavior: "smooth" });
  }, [lastMessageId]);

  return (
    <section className={styles.thread} ref={threadRef} aria-label={title}>
      <ChannelHeader
        icon={ThreadIcon}
        name={title}
        toolbar={
          <>
            <ResultSquares run={run} />
            <button type="button" className={styles.depth} onClick={() => onAction("history")}>
              <ClockIcon size="xs" color="currentColor" aria-hidden />
              <RollingText text={depthLabel} />
            </button>
          </>
        }
      />
      <ScrollerAuto className={styles.messages} ref={scrollerRef} aria-live="polite">
        <div className={styles.feed}>
          <ThreadWelcome channel={{ id: "2", name: title, type: 11 }} startedBy={<b>Flake</b>} />
          <ChannelMessages messages={messages} onAction={onAction} />
        </div>
      </ScrollerAuto>
      {footer}
    </section>
  );
}
