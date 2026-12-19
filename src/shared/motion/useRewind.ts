import { type RefObject, useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";

import type { Tier } from "@/shared/tiers";

import { celebrate, centreZoom, type Stage, zoomTravel } from "./celebrate";
import { flash, rewindScroll } from "./rewindScroll";

export type RewindPill = { label: string; isVisible: boolean };

export type RewindTrack = {
  offsetOf: (index: number) => number;
  indexAt: (scrollTop: number) => number;
  labelOf: (index: number) => string;
  elementOf: (index: number) => Element | null;
  stage: Stage;
};

const FLASHES: Record<"arrival" | "year" | "impact", Keyframe[]> = {
  arrival: [
    { backgroundColor: "hsl(235 86% 65% / 0.38)" },
    { backgroundColor: "hsl(235 86% 65% / 0.08)" },
  ],
  year: [
    { filter: "brightness(2.4) drop-shadow(0 0 6px #5865f2)", transform: "scale(1.06)" },
    { filter: "none", transform: "none" },
  ],
  impact: [
    { transform: "translateY(0)" },
    { transform: "translateY(-10px)" },
    { transform: "translateY(6px)" },
    { transform: "translateY(-3px)" },
    { transform: "translateY(0)" },
  ],
};

// Drama runs from 0 (a miss) to 6 (a snowflake): rarer answers travel further, take longer
// and sail past the month before settling back.
function motionFor(drama: number, months: number) {
  return {
    screens: 2 + drama,
    duration: Math.min(2200, 900 + months * 20) * (1 + drama * 0.15),
    overshoot: drama >= 4 ? 0.6 + (drama - 4) * 0.4 : 0,
  };
}

function travelStart(scroller: HTMLElement, to: number, screens: number): number {
  const limit = scroller.clientHeight * screens;
  const from = scroller.scrollTop;
  return Math.abs(to - from) <= limit ? from : to + Math.sign(from - to) * limit;
}

function flashNewYear(lane: RewindTrack, previous: number, index: number) {
  if (lane.labelOf(index).slice(-4) === lane.labelOf(previous).slice(-4)) return;
  flash(lane.elementOf(index)?.firstElementChild ?? null, FLASHES.year, 700);
}

type Travel = { from: number; drama: Tier; duration: number };

function beginTravel(scroller: HTMLElement, lane: RewindTrack, { from, drama, duration }: Travel) {
  scroller.scrollTop = from;
  scroller.dataset.rewinding = "";
  centreZoom(lane.stage.body, from, scroller.clientHeight);
  zoomTravel(lane.stage.body, drama, duration);
}

function land(scroller: HTMLElement, lane: RewindTrack, targetIndex: number, drama: Tier) {
  delete scroller.dataset.rewinding;
  celebrate(lane.stage, drama);
  flash(lane.elementOf(targetIndex), FLASHES.arrival, 1800 + drama * 200);
  if (drama >= 5) flash(scroller.parentElement, FLASHES.impact, 420);
}

function useLatest<Value>(value: Value) {
  const ref = useRef(value);
  useLayoutEffect(() => {
    ref.current = value;
  });
  return ref;
}

function usePill() {
  const [pill, setPill] = useState<RewindPill | null>(null);
  const hideRef = useRef(0);
  const show = useCallback((label: string) => {
    window.clearTimeout(hideRef.current);
    if (label !== "") setPill({ label, isVisible: true });
  }, []);
  const hideSoon = useCallback(() => {
    hideRef.current = window.setTimeout(
      () => setPill((shown) => shown && { ...shown, isVisible: false }),
      1100,
    );
  }, []);
  return { pill, show, hideSoon };
}

export function useRewind(
  scrollerRef: RefObject<HTMLElement | null>,
  trackOf: (scroller: HTMLElement) => RewindTrack,
) {
  const { pill, show, hideSoon } = usePill();
  const stopRef = useRef<() => void>(() => undefined);
  const trackOfRef = useLatest(trackOf);
  const place = useCallback(
    (targetIndex: number) => {
      const scroller = scrollerRef.current;
      if (scroller === null) return;
      stopRef.current();
      scroller.scrollTop = trackOfRef.current(scroller).offsetOf(targetIndex);
    },
    [scrollerRef, trackOfRef],
  );
  const rewind = useCallback(
    (targetIndex: number, drama: Tier) => {
      const scroller = scrollerRef.current;
      if (scroller === null || scroller.clientHeight === 0) return;
      const lane = trackOfRef.current(scroller);
      stopRef.current();
      const startIndex = lane.indexAt(scroller.scrollTop);
      const motion = motionFor(drama, Math.abs(targetIndex - startIndex));
      const to = lane.offsetOf(targetIndex);
      const from = travelStart(scroller, to, motion.screens);
      beginTravel(scroller, lane, { from, drama, duration: motion.duration });
      let current = startIndex;
      stopRef.current = rewindScroll(scroller, to, {
        ...motion,
        onFrame: (top) => {
          centreZoom(lane.stage.body, top, scroller.clientHeight);
          const progress = to === from ? 1 : (top - from) / (to - from);
          const index = Math.round(startIndex + (targetIndex - startIndex) * progress);
          if (index === current) return;
          flashNewYear(lane, current, index);
          current = index;
          show(lane.labelOf(index));
        },
        onDone: () => {
          land(scroller, lane, targetIndex, drama);
          hideSoon();
        },
      });
    },
    [scrollerRef, trackOfRef, show, hideSoon],
  );
  useEffect(() => () => stopRef.current(), []);
  return { pill, place, rewind };
}
