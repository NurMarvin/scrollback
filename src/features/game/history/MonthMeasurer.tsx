import { useLayoutEffect, useRef, useState } from "react";

import type { HistoryMonth } from "./historyMessages";
import styles from "./HistoryPane.module.css";
import { MonthContent } from "./MonthList";

type MonthMeasurerProps = {
  months: readonly HistoryMonth[];
  channelName: string;
  onMeasured: (heights: number[]) => void;
};

type Pass = { next: number; attempt: number };

const BATCH = 8;

function readBatch(box: HTMLElement, heights: number[]) {
  for (const sample of box.querySelectorAll<HTMLElement>(":scope > [data-index]")) {
    heights[Number(sample.dataset.index)] = sample.getBoundingClientRect().height;
  }
}

// Measures every month out of sight before the list scrolls. Fonts load only when text first needs
// them, so a batch that started a font download is measured again once it arrives.
export function MonthMeasurer({ months, channelName, onMeasured }: MonthMeasurerProps) {
  const count = months.length + 1;
  const [pass, setPass] = useState<Pass>({ next: 0, attempt: 0 });
  const heightsRef = useRef<number[]>([]);
  const boxRef = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    if (boxRef.current === null) return;
    readBatch(boxRef.current, heightsRef.current);
    let isLive = true;
    if (document.fonts.status === "loading") {
      void document.fonts.ready.then(
        () => isLive && setPass({ next: pass.next, attempt: pass.attempt + 1 }),
      );
      return () => {
        isLive = false;
      };
    }
    if (pass.next + BATCH >= count) return onMeasured(heightsRef.current);
    const frame = requestAnimationFrame(() => setPass({ next: pass.next + BATCH, attempt: 0 }));
    return () => cancelAnimationFrame(frame);
  }, [pass, count, onMeasured]);
  const batch = Array.from(
    { length: Math.min(BATCH, count - pass.next) },
    (_slot, offset) => pass.next + offset,
  );
  return (
    <div className={styles.measurer} ref={boxRef} inert aria-hidden>
      {batch.map((index) => (
        <section key={index} data-index={index}>
          <MonthContent months={months} index={index} isFocus={false} channelName={channelName} />
        </section>
      ))}
    </div>
  );
}
