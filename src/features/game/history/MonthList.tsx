import type { Virtualizer } from "@tanstack/react-virtual";
import { ChannelWelcome, MessageDivider } from "discord-mana";
import { type CSSProperties, memo } from "react";

import { ChannelMessages } from "@/shared/layout/ChannelMessages";

import styles from "./HistoryPane.module.css";
import type { HistoryMonth } from "./historyMessages";

type MonthListProps = {
  virtualizer: Virtualizer<HTMLDivElement, Element>;
  months: readonly HistoryMonth[];
  focusIndex: number;
  isReached: boolean;
  channelName: string;
};

const MAX_BLUR_STEPS = 24;

function placeStyle(distance: number, start: number): CSSProperties {
  return {
    "--distance": Math.min(distance, MAX_BLUR_STEPS),
    transform: `translateY(${start}px)`,
  } as CSSProperties;
}

type MonthContentProps = {
  months: readonly HistoryMonth[];
  index: number;
  isFocus: boolean;
  channelName: string;
};

export const MonthContent = memo(function MonthContent({
  months,
  index,
  isFocus,
  channelName,
}: MonthContentProps) {
  const month = months[index - 1];
  if (month === undefined)
    return <ChannelWelcome channel={{ id: "1", name: channelName, type: 0 }} />;
  return (
    <>
      <MessageDivider isUnread={isFocus}>{month.label}</MessageDivider>
      <ChannelMessages messages={month.messages} />
    </>
  );
});

export function MonthList({
  virtualizer,
  months,
  focusIndex,
  isReached,
  channelName,
}: MonthListProps) {
  return (
    <div className={styles.track} style={{ height: virtualizer.getTotalSize() }}>
      {virtualizer.getVirtualItems().map((item) => {
        const isFocus = item.index === focusIndex && isReached;
        return (
          <section
            key={item.key}
            data-index={item.index}
            inert={item.index !== focusIndex}
            className={isFocus ? `${styles.month} ${styles.reached}` : styles.month}
            style={placeStyle(Math.abs(item.index - focusIndex), item.start)}
          >
            <MonthContent
              months={months}
              index={item.index}
              isFocus={isFocus}
              channelName={channelName}
            />
          </section>
        );
      })}
    </div>
  );
}
