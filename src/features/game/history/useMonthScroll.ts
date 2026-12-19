import type { Virtualizer } from "@tanstack/react-virtual";
import { type RefObject, useEffect } from "react";

const EDGE = 16;

// Only the reached month can be read by hand: wheel and touch scroll inside its bounds, and the
// rest of the timeline stays out of reach.
function rangeOf(virtualizer: Virtualizer<HTMLDivElement, Element>, index: number, height: number) {
  const month = virtualizer.measurementsCache[index];
  const centre = virtualizer.getOffsetForIndex(index, "center")?.[0] ?? 0;
  if (month === undefined) return { low: centre, high: centre };
  return {
    low: Math.min(centre, month.start - EDGE),
    high: Math.max(centre, month.end - height + EDGE),
  };
}

export function useMonthScroll(
  scrollerRef: RefObject<HTMLDivElement | null>,
  virtualizer: Virtualizer<HTMLDivElement, Element>,
  focusIndex: number,
) {
  useEffect(() => {
    const scroller = scrollerRef.current;
    if (scroller === null) return;
    let touchY = 0;
    const scrollBy = (delta: number) => {
      if ("rewinding" in scroller.dataset) return;
      const { low, high } = rangeOf(virtualizer, focusIndex, scroller.clientHeight);
      scroller.scrollTop = Math.min(high, Math.max(low, scroller.scrollTop + delta));
    };
    const onWheel = (event: WheelEvent) => {
      event.preventDefault();
      scrollBy(event.deltaMode === 1 ? event.deltaY * 40 : event.deltaY);
    };
    const onTouchStart = (event: TouchEvent) => {
      touchY = event.touches[0]?.clientY ?? 0;
    };
    const onTouchMove = (event: TouchEvent) => {
      const y = event.touches[0]?.clientY ?? touchY;
      scrollBy(touchY - y);
      touchY = y;
    };
    scroller.addEventListener("wheel", onWheel, { passive: false });
    scroller.addEventListener("touchstart", onTouchStart, { passive: true });
    scroller.addEventListener("touchmove", onTouchMove, { passive: true });
    return () => {
      scroller.removeEventListener("wheel", onWheel);
      scroller.removeEventListener("touchstart", onTouchStart);
      scroller.removeEventListener("touchmove", onTouchMove);
    };
  }, [scrollerRef, virtualizer, focusIndex]);
}
