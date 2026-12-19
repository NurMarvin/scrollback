import { useRef } from "react";

import styles from "./motion.module.css";
import { usePlayOnChange } from "./usePlayOnChange";

const ROLL: Keyframe[] = [
  { opacity: 0, transform: "translateY(-90%)" },
  { opacity: 1, transform: "translateY(8%)", offset: 0.75 },
  { opacity: 1, transform: "translateY(0)" },
];

export function RollingText({ text }: { text: string }) {
  const textRef = useRef<HTMLSpanElement>(null);
  usePlayOnChange(textRef, text, (element) => {
    if (element.getAnimations().length > 0) return;
    element.animate(ROLL, { duration: 380, easing: "cubic-bezier(0.2, 0.9, 0.3, 1)" });
  });
  return (
    <span className={styles.window}>
      <span ref={textRef}>{text}</span>
    </span>
  );
}
