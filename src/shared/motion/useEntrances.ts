import { type RefObject, useEffect, useRef } from "react";

import { prefersReducedMotion } from "./rewindScroll";

const SLIDE_IN: Keyframe[] = [
  { opacity: 0, transform: "translateY(8px)" },
  { opacity: 1, transform: "none" },
];

const POP: Keyframe[] = [
  { transform: "scale(0.3)", opacity: 0 },
  { transform: "scale(1.2)", opacity: 1, offset: 0.6 },
  { transform: "scale(1)" },
];

const EMBED_IN: Keyframe[] = [
  { opacity: 0, transform: "translateX(-10px) scale(0.97)" },
  { opacity: 1, transform: "none" },
];

function playEntrance(message: Element) {
  message.animate(SLIDE_IN, { duration: 240, easing: "ease-out" });
  for (const reaction of message.querySelectorAll('[class*="reaction"]')) {
    reaction.animate(POP, { duration: 360, delay: 140, easing: "ease-out", fill: "backwards" });
  }
  message.querySelector('[class*="embedFull"], article')?.animate(EMBED_IN, {
    duration: 340,
    delay: 120,
    easing: "cubic-bezier(0.2, 0.9, 0.3, 1)",
    fill: "backwards",
  });
}

export function useEntrances(
  scrollerRef: RefObject<HTMLElement | null>,
  ids: readonly string[],
  onFresh: (freshIds: readonly string[]) => void,
) {
  const seenRef = useRef<ReadonlySet<string> | null>(null);
  useEffect(() => {
    const seen = seenRef.current;
    seenRef.current = new Set(ids);
    const fresh = ids.filter((id) => seen !== null && !seen.has(id));
    if (fresh.length === 0 || prefersReducedMotion()) return;
    for (const id of fresh) {
      const message = scrollerRef.current?.querySelector(`[id$="-${id}"]`);
      if (message) playEntrance(message);
    }
    onFresh(fresh);
  });
}
