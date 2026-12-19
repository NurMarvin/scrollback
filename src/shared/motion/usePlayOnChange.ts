import { type RefObject, useEffect, useRef } from "react";

import { prefersReducedMotion } from "./rewindScroll";

export function usePlayOnChange(
  ref: RefObject<Element | null>,
  value: unknown,
  play: (element: Element) => void,
) {
  const seenRef = useRef(value);
  useEffect(() => {
    if (Object.is(seenRef.current, value)) return;
    seenRef.current = value;
    if (ref.current !== null && !prefersReducedMotion()) play(ref.current);
  });
}
