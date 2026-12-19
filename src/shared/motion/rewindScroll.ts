export type RewindOptions = {
  duration: number;
  overshoot: number;
  onFrame: (scrollTop: number) => void;
  onDone: () => void;
};

export function prefersReducedMotion(): boolean {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

// easeOutBack: with overshoot 0 it eases out like a cubic; higher values sail past the target and settle back.
function easeOut(progress: number, overshoot: number): number {
  const rest = progress - 1;
  return 1 + (overshoot + 1) * rest ** 3 + overshoot * rest ** 2;
}

export function rewindScroll(
  scroller: HTMLElement,
  top: number,
  options: RewindOptions,
): () => void {
  const from = scroller.scrollTop;
  const distance = top - from;
  if (prefersReducedMotion() || Math.abs(distance) < 4) {
    scroller.scrollTop = top;
    options.onFrame(top);
    options.onDone();
    return () => undefined;
  }
  const { duration } = options;
  const start = performance.now();
  let frame = 0;
  const step = (now: number) => {
    const progress = Math.min(1, (now - start) / duration);
    const next = from + distance * easeOut(progress, options.overshoot);
    scroller.scrollTop = next;
    options.onFrame(next);
    if (progress < 1) {
      frame = requestAnimationFrame(step);
      return;
    }
    options.onDone();
  };
  frame = requestAnimationFrame(step);
  return () => cancelAnimationFrame(frame);
}

export function flash(element: Element | null, keyframes: Keyframe[], duration: number) {
  if (element === null || prefersReducedMotion()) return;
  element.animate(keyframes, { duration, easing: "ease-out" });
}
