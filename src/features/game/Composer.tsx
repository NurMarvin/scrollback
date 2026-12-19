import {
  ChannelTextArea,
  type ChannelTextAreaHandle,
  ClockIcon,
  SendMessageIcon,
} from "discord-mana";
import { type ReactNode, type Ref, useImperativeHandle, useRef, useState } from "react";

import type { Prompt } from "@/shared/bank/bankTypes";
import {
  type Run,
  type RunMode,
  SECONDS_PER_PROMPT,
  pendingSuggestion,
} from "@/shared/run/runState";

import styles from "./RunThread.module.css";

type ComposerProps = {
  run: Run | null;
  prompt: Prompt | undefined;
  mode: RunMode;
  threadName: string;
  isLocked: boolean;
  secondsLeft: number;
  onGuess: (text: string) => void;
  onIdleEnter: () => void;
  ref: Ref<ComposerHandle>;
};

export type ComposerHandle = { focus: () => void };

function clock(seconds: number): string {
  return `0:${String(Math.ceil(seconds)).padStart(2, "0")}`;
}

function contextOf(run: Run | null, prompt: Prompt | undefined): ReactNode {
  if (run === null)
    return (
      <>
        <b>Ready?</b> Press Enter for your first prompt
      </>
    );
  const suggestion = pendingSuggestion(run);
  if (suggestion !== null) {
    return (
      <>
        Did you mean <b>{prompt?.answers[suggestion]?.name}</b>? Press Enter for yes
      </>
    );
  }
  if (run.phase === "asking")
    return (
      <>
        Answering <b>{prompt?.prompt}</b>
      </>
    );
  if (run.phase === "finished")
    return (
      <>
        Press <b>Enter</b> to play again
      </>
    );
  const isLast = run.position + 1 >= run.promptIds.length;
  return isLast ? (
    <>
      Press <b>Enter</b> to see your results
    </>
  ) : (
    <>
      Press <b>Enter</b> for prompt {run.position + 2} of {run.promptIds.length}
    </>
  );
}

function SendButton({ onSend }: { onSend: () => void }) {
  return (
    <button
      type="button"
      className={styles.send}
      aria-label="Send"
      onPointerDown={(event) => event.preventDefault()}
      onClick={onSend}
    >
      <SendMessageIcon size="sm" color="currentColor" />
    </button>
  );
}

function Countdown({ secondsLeft }: { secondsLeft: number }) {
  const isLow = secondsLeft <= 5;
  return (
    <>
      <span
        className={isLow ? styles.low : styles.timer}
        role="timer"
        aria-label={`${Math.ceil(secondsLeft)} seconds left`}
      >
        <ClockIcon size="xs" color="currentColor" aria-hidden />
        {clock(secondsLeft)}
      </span>
      <span
        className={isLow ? `${styles.drain} ${styles.drainLow}` : styles.drain}
        style={{ width: `${(secondsLeft / SECONDS_PER_PROMPT) * 100}%` }}
        aria-hidden
      />
    </>
  );
}

type AnswerInputProps = {
  isAsking: boolean;
  placeholder: string;
  onGuess: (text: string) => void;
  onIdleEnter: () => void;
  ref: Ref<ComposerHandle>;
};

function AnswerInput({ isAsking, placeholder, onGuess, onIdleEnter, ref }: AnswerInputProps) {
  const inputRef = useRef<ChannelTextAreaHandle>(null);
  const [draft, setDraft] = useState("");
  useImperativeHandle(ref, () => ({ focus: () => inputRef.current?.focus() }), []);
  const send = () => {
    if (!isAsking) return onIdleEnter();
    if (draft.trim() === "") return onIdleEnter();
    onGuess(draft);
    setDraft("");
    inputRef.current?.focus();
  };
  return (
    <div className={styles.inputRow}>
      <ChannelTextArea
        ref={inputRef}
        className={styles.input}
        value={draft}
        onChange={setDraft}
        placeholder={placeholder}
        accessibilityLabel="Your answer"
        spellcheckEnabled={false}
        renderAttachButton={() => null}
        renderButtons={() => null}
        onKeyDown={(event) => {
          if (event.key !== "Enter" || event.shiftKey) return;
          event.preventDefault();
          send();
        }}
      />
      <SendButton onSend={send} />
    </div>
  );
}

export function Composer({
  run,
  prompt,
  mode,
  secondsLeft,
  threadName,
  isLocked,
  onGuess,
  onIdleEnter,
  ref,
}: ComposerProps) {
  const isAsking = run?.phase === "asking";
  if (isLocked || (run?.phase === "finished" && mode === "daily")) {
    return (
      <p className={styles.archived}>
        {isLocked
          ? "This post is archived. Start a new post to play again."
          : "This post is archived. Flake posts a new daily at midnight, and #unlimited is open any time."}
      </p>
    );
  }
  return (
    <div className={styles.composer}>
      <div className={styles.field}>
        <div className={styles.context}>
          <span className={styles.contextText}>{contextOf(run, prompt)}</span>
          {isAsking && <Countdown secondsLeft={secondsLeft} />}
        </div>
        <AnswerInput
          isAsking={isAsking}
          placeholder={`Message "${threadName}"`}
          onGuess={onGuess}
          onIdleEnter={onIdleEnter}
          ref={ref}
        />
      </div>
    </div>
  );
}
