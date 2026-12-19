import { useEffect, useRef, useState } from "react";

import { prefersReducedMotion } from "./rewindScroll";

const STEPS = 10;
const STEP_MS = 60;

export function useCountUp(target: number, runKey: string): number {
  const [shown, setShown] = useState({ runKey, value: target });
  const playedKeyRef = useRef(runKey);
  useEffect(() => {
    if (playedKeyRef.current === runKey) return;
    playedKeyRef.current = runKey;
    if (prefersReducedMotion()) return;
    let step = 0;
    const timer = window.setInterval(() => {
      step += 1;
      const eased = 1 - (1 - step / STEPS) ** 3;
      setShown({ runKey, value: Math.round(target * eased) });
      if (step >= STEPS) window.clearInterval(timer);
    }, STEP_MS);
    return () => window.clearInterval(timer);
  }, [target, runKey]);
  if (shown.runKey === runKey) return shown.value;
  return prefersReducedMotion() ? target : 0;
}
