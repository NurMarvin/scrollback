import { maxPoints, type Run, totalPoints } from "./runState";

const DISCORD_LAUNCH = new Date(2015, 4, 13);

export function depthOf(run: Run | null): number {
  if (run === null) return 0;
  return Math.min(1, totalPoints(run) / maxPoints(run));
}

export function dateAtDepth(depth: number, now: Date): Date {
  const span = now.getTime() - DISCORD_LAUNCH.getTime();
  return new Date(now.getTime() - depth * span);
}
