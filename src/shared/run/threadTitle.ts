import type { Pack } from "@/shared/bank/bankTypes";
import { dailyNumber } from "@/shared/localDate";
import type { RunMode } from "@/shared/run/runState";

export function threadTitleOf(mode: RunMode, pack: Pack | undefined, day: string): string {
  if (mode === "daily") return `Daily #${dailyNumber(day)}`;
  return pack ? `${pack.name} run` : "Unlimited run";
}
