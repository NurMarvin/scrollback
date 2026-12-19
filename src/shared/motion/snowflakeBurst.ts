import { prefersReducedMotion } from "./rewindScroll";
import styles from "./motion.module.css";

const FLAKE_COUNT = 18;
const FLAKE_PATH = "M12 2v20M3.3 7l17.4 10M3.3 17L20.7 7M9 4l3 2.5L15 4M9 20l3-2.5 3 2.5";

function flakeElement(index: number): SVGSVGElement {
  const angle = (index / FLAKE_COUNT) * Math.PI * 2 + (index % 3) * 0.2;
  const distance = 70 + ((index * 37) % 90);
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("class", styles.flake ?? "");
  svg.innerHTML = `<path d="${FLAKE_PATH}" stroke="currentColor" stroke-width="2" stroke-linecap="round" fill="none"/>`;
  svg.style.setProperty("--dx", `${Math.cos(angle) * distance}px`);
  svg.style.setProperty("--dy", `${Math.sin(angle) * distance - 50}px`);
  svg.style.setProperty("--spin", `${(index % 2 === 0 ? 1 : -1) * (160 + index * 18)}deg`);
  svg.style.setProperty("--delay", `${(index % 5) * 35}ms`);
  svg.style.setProperty("--size", `${10 + (index % 4) * 4}px`);
  return svg;
}

export function playSnowflakeBurst(host: HTMLElement) {
  if (prefersReducedMotion()) return;
  const burst = document.createElement("div");
  burst.className = styles.burst ?? "";
  burst.setAttribute("aria-hidden", "true");
  burst.append(...Array.from({ length: FLAKE_COUNT }, (_unused, index) => flakeElement(index)));
  host.append(burst);
  window.setTimeout(() => burst.remove(), 1600);
}
