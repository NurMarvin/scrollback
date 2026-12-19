import { type Tier, tierInfo } from "@/shared/tiers";

import { prefersReducedMotion } from "./rewindScroll";

function hex(color: number): string {
  return `#${color.toString(16).padStart(6, "0")}`;
}

function spawn(layer: HTMLElement, className: string | undefined, text = ""): HTMLElement {
  const element = document.createElement("div");
  element.className = className ?? "";
  element.textContent = text;
  layer.append(element);
  return element;
}

function animateOnce(
  element: HTMLElement,
  keyframes: Keyframe[],
  options: KeyframeAnimationOptions,
) {
  element.animate(keyframes, { fill: "forwards", ...options }).addEventListener("finish", () => {
    element.remove();
  });
}

// The track pulls back while it travels, more for rarer answers; the scroll position moves the
// zoom centre each frame so the middle of the view stays put.
export function zoomTravel(body: HTMLElement | null, tier: Tier, duration: number) {
  if (body === null || tier < 3 || prefersReducedMotion()) return;
  const far = `scale(${1 - tier * 0.035})`;
  body.animate(
    [
      { transform: "scale(1)" },
      { transform: far, offset: 0.18 },
      { transform: far, offset: 0.82 },
      { transform: "scale(1)" },
    ],
    { duration, easing: "ease-in-out" },
  );
}

export function centreZoom(body: HTMLElement | null, scrollTop: number, height: number) {
  if (body !== null) body.style.transformOrigin = `50% ${scrollTop + height / 2}px`;
}

function punch(body: HTMLElement | null, tier: Tier) {
  if (body === null) return;
  const peak = 1 + tier * 0.025;
  body.animate(
    [{ transform: `scale(${peak})` }, { transform: "scale(0.985)" }, { transform: "scale(1)" }],
    { duration: 380 + tier * 60, easing: "ease-out" },
  );
}

function stamp(layer: HTMLElement, styles: CelebrationStyles, tier: Tier) {
  const info = tierInfo(tier);
  const card = spawn(layer, styles.stamp);
  card.style.setProperty("--tier", hex(info.color));
  spawn(card, styles.points, `+${info.points}`);
  spawn(card, styles.tierName, info.name);
  animateOnce(
    card,
    [
      { transform: "scale(2.6) rotate(-8deg)", opacity: 0 },
      { transform: "scale(0.92) rotate(2deg)", opacity: 1, offset: 0.14 },
      { transform: "scale(1) rotate(0deg)", opacity: 1, offset: 0.24 },
      { transform: "scale(1) translateY(0)", opacity: 1, offset: 0.78 },
      { transform: "scale(0.96) translateY(-40px)", opacity: 0 },
    ],
    { duration: 1500 + tier * 150, easing: "ease-out" },
  );
}

function shockwave(layer: HTMLElement, styles: CelebrationStyles, tier: Tier) {
  const ring = spawn(layer, styles.ring);
  ring.style.setProperty("--tier", hex(tierInfo(tier).color));
  animateOnce(
    ring,
    [
      { transform: "scale(0.1)", opacity: 1 },
      { transform: `scale(${2 + tier})`, opacity: 0 },
    ],
    { duration: 700, easing: "cubic-bezier(0.1, 0.8, 0.3, 1)" },
  );
  animateOnce(spawn(layer, styles.flash), [{ opacity: 0.55 }, { opacity: 0 }], { duration: 450 });
}

function confetti(layer: HTMLElement, styles: CelebrationStyles, tier: Tier) {
  const colors = [hex(tierInfo(tier).color), "#5865f2", "#ffffff", "#fee75c"];
  for (let piece = 0; piece < tier * 10; piece++) {
    const bit = spawn(layer, styles.confetti);
    const angle = Math.random() * Math.PI * 2;
    const reach = 120 + Math.random() * (90 + tier * 40);
    const fall = 140 + Math.random() * 160;
    bit.style.background = colors[piece % colors.length] ?? "#ffffff";
    animateOnce(
      bit,
      [
        { transform: "translate(0, 0) rotate(0deg) scale(1)", opacity: 1 },
        {
          transform: `translate(${Math.cos(angle) * reach}px, ${Math.sin(angle) * reach}px) rotate(${Math.random() * 540}deg) scale(1)`,
          opacity: 1,
          offset: 0.35,
        },
        {
          transform: `translate(${Math.cos(angle) * reach * 1.2}px, ${Math.sin(angle) * reach + fall}px) rotate(${Math.random() * 900}deg) scale(0.6)`,
          opacity: 0,
        },
      ],
      { duration: 1200 + Math.random() * 700, easing: "cubic-bezier(0.15, 0.7, 0.4, 1)" },
    );
  }
}

// The CSS module classes for stamp, points, tierName, ring, flash and confetti.
type CelebrationStyles = Readonly<Record<string, string>>;

export type Stage = {
  layer: HTMLElement | null;
  body: HTMLElement | null;
  styles: CelebrationStyles;
};

export function celebrate({ layer, body, styles }: Stage, tier: Tier) {
  if (layer === null || tier === 0 || prefersReducedMotion()) return;
  punch(body, tier);
  stamp(layer, styles, tier);
  if (tier >= 3) confetti(layer, styles, tier);
  if (tier >= 4) shockwave(layer, styles, tier);
}
