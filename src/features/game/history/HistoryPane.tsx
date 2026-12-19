import { useVirtualizer, type Virtualizer } from "@tanstack/react-virtual";
import { ArrowSmallLeftIcon, HeaderBar, MessagesWrapper, TextIcon } from "discord-mana";
import {
  type RefObject,
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import { useTimeline } from "@/shared/bank/useBank";
import { ChannelHeader } from "@/shared/layout/ChannelHeader";
import { useElementWidth } from "@/shared/layout/useElementWidth";
import { RollingText } from "@/shared/motion/RollingText";
import type { Stage } from "@/shared/motion/celebrate";
import { type RewindPill, type RewindTrack, useRewind } from "@/shared/motion/useRewind";
import type { Tier } from "@/shared/tiers";

import styles from "./HistoryPane.module.css";
import { MonthList } from "./MonthList";
import { MonthMeasurer } from "./MonthMeasurer";
import { useMonthScroll } from "./useMonthScroll";
import { groupByMonth, type HistoryMonth, monthAtOrBefore, monthKeyOf } from "./historyMessages";

type HistoryPaneProps = {
  channelName: string;
  reachedDate: Date | null;
  revealKey: string;
  drama: Tier;
  onBack: () => void;
};

type FollowRevealOptions = {
  isReady: boolean;
  focusIndex: number;
  revealKey: string;
  drama: Tier;
};

// Opening the channel or reloading lands on the reached month at once; only a fresh reveal scrolls.
function useFollowReveal(
  { isReady, focusIndex, revealKey, drama }: FollowRevealOptions,
  { place, rewind }: Pick<ReturnType<typeof useRewind>, "place" | "rewind">,
) {
  const seenKeyRef = useRef<string | null>(null);
  useEffect(() => {
    if (!isReady) return;
    const isFreshReveal =
      seenKeyRef.current !== null && revealKey !== "" && revealKey !== seenKeyRef.current;
    seenKeyRef.current = revealKey;
    if (isFreshReveal) rewind(focusIndex, drama);
    else place(focusIndex);
  }, [isReady, focusIndex, revealKey, drama, place, rewind]);
}

function DatePill({ pill }: { pill: RewindPill | null }) {
  if (pill === null) return null;
  return (
    <div className={styles.pill} data-visible={pill.isVisible} aria-hidden>
      <RollingText text={pill.label} />
    </div>
  );
}

function HistoryHeader({ channelName, onBack }: { channelName: string; onBack: () => void }) {
  return (
    <ChannelHeader
      icon={TextIcon}
      name={channelName}
      topic="Discord's history, May 2015 to today. Rare answers scroll you up here."
      leading={
        <HeaderBar.Icon
          className={styles.back}
          icon={ArrowSmallLeftIcon}
          tooltip="Back to the run"
          onClick={onBack}
        />
      }
    />
  );
}

function focusIndexOf(months: readonly HistoryMonth[], reachedDate: Date | null): number {
  if (reachedDate === null) return months.length;
  const key = monthAtOrBefore(months, monthKeyOf(reachedDate))?.key;
  return (
    Math.max(
      0,
      months.findIndex((month) => month.key === key),
    ) + 1
  );
}

function trackOf(
  virtualizer: Virtualizer<HTMLDivElement, Element>,
  months: readonly HistoryMonth[],
  scroller: HTMLElement,
  layer: HTMLElement | null,
): RewindTrack {
  const body = scroller.querySelector<HTMLElement>(`.${styles.track}`);
  const stage: Stage = { layer, body, styles };
  return {
    stage,
    offsetOf: (index) => virtualizer.getOffsetForIndex(index, "center")?.[0] ?? 0,
    indexAt: (top) =>
      virtualizer.getVirtualItemForOffset(top + scroller.clientHeight / 2)?.index ?? 0,
    labelOf: (index) => months[index - 1]?.label ?? "",
    elementOf: (index) => scroller.querySelector(`[data-index="${index}"]`),
  };
}

type Measured = { width: number; heights: number[] };

// Heights belong to the width they were measured at; a new width means measuring again.
function useMonthHeights(scrollerRef: RefObject<HTMLDivElement | null>) {
  const width = useElementWidth(scrollerRef);
  const [measured, setMeasured] = useState<Measured | null>(null);
  const onMeasured = useCallback((heights: number[]) => setMeasured({ width, heights }), [width]);
  const heights = measured?.width === width ? measured.heights : null;
  return { width, heights, onMeasured };
}

function useMonthVirtualizer(
  scrollerRef: RefObject<HTMLDivElement | null>,
  count: number,
  heights: readonly number[] | null,
) {
  const virtualizer = useVirtualizer({
    count: heights === null ? 0 : count,
    getScrollElement: () => scrollerRef.current,
    estimateSize: (index) => heights?.[index] ?? 0,
    overscan: 2,
  });
  useLayoutEffect(() => {
    if (heights !== null) virtualizer.measure();
  }, [virtualizer, heights]);
  return virtualizer;
}

export function HistoryPane({
  channelName,
  reachedDate,
  revealKey,
  drama,
  onBack,
}: HistoryPaneProps) {
  const events = useTimeline();
  const months = useMemo(() => groupByMonth(events), [events]);
  const scrollerRef = useRef<HTMLDivElement>(null);
  const layerRef = useRef<HTMLDivElement>(null);
  const focusIndex = focusIndexOf(months, reachedDate);
  const { width, heights, onMeasured } = useMonthHeights(scrollerRef);
  const virtualizer = useMonthVirtualizer(scrollerRef, months.length + 1, heights);
  const { pill, place, rewind } = useRewind(scrollerRef, (scroller) =>
    trackOf(virtualizer, months, scroller, layerRef.current),
  );
  useFollowReveal({ isReady: heights !== null, focusIndex, revealKey, drama }, { place, rewind });
  useMonthScroll(scrollerRef, virtualizer, focusIndex);

  return (
    <section className={styles.pane} aria-label={`#${channelName}`}>
      <HistoryHeader channelName={channelName} onBack={onBack} />
      <MessagesWrapper className={styles.wrapper} newMessagesBar={<DatePill pill={pill} />}>
        <div className={styles.scroller} ref={scrollerRef}>
          {width > 0 && heights === null && (
            <MonthMeasurer
              key={width}
              months={months}
              channelName={channelName}
              onMeasured={onMeasured}
            />
          )}
          <MonthList
            virtualizer={virtualizer}
            months={months}
            focusIndex={focusIndex}
            isReached={reachedDate !== null}
            channelName={channelName}
          />
        </div>
        <div className={styles.layer} ref={layerRef} aria-hidden />
      </MessagesWrapper>
    </section>
  );
}
