import { dailyNumber, monthYear } from "@/shared/localDate";
import { tierInfo } from "@/shared/tiers";

import { maxPoints, type Run, totalPoints } from "./runState";
import { dateAtDepth, depthOf } from "./scrollDepth";

export type ShareContext = { packName: string | null; now: Date; origin: string };

// Dailies link to the same day, so a friend lands on the post they can play too.
export function shareText(run: Run, { packName, now, origin }: ShareContext): string {
  const label =
    run.mode === "daily"
      ? `Scrollback #${dailyNumber(run.day)}`
      : `Scrollback · ${packName ?? "unlimited"}`;
  const squares = run.results.map((result) => tierInfo(result.tier).square).join("");
  const reached = monthYear(dateAtDepth(depthOf(run), now));
  const link = run.mode === "daily" ? `${origin}/daily/${run.day}` : origin;
  return `${label} · ${totalPoints(run)}/${maxPoints(run)}\n${squares}\nScrolled back to ${reached}\n${link}`;
}
