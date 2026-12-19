import { useNavigate } from "@tanstack/react-router";

import { useBank } from "@/shared/bank/useBank";

import { type NewRun, newRun } from "./newRun";
import { saveRun } from "./runArchive";
import type { Run } from "./runState";

type PostKey = Pick<Run, "id" | "mode" | "packId" | "day">;

export function postLink({ id, mode, packId, day }: PostKey) {
  if (mode === "daily") return { to: "/daily/$day", params: { day } } as const;
  if (packId !== null)
    return { to: "/packs/$packId/$runId", params: { packId, runId: id } } as const;
  return { to: "/unlimited/$runId", params: { runId: id } } as const;
}

// Creating a post starts the run, the way a new forum post opens straight into its thread.
export function useStartRun() {
  const bank = useBank();
  const navigate = useNavigate();
  return (spec: NewRun) => {
    const now = Date.now();
    const run = newRun(spec, bank, now);
    saveRun(run, bank, now);
    void navigate(postLink(run));
  };
}
