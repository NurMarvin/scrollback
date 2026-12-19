import type { APIResolvedRole } from "discord-mana";

import { TIERS, type Tier } from "@/shared/tiers";

const ROLE_ID_BASE = 2000;

export function tierRoleId(tier: Tier): string {
  return String(ROLE_ID_BASE + tier);
}

export function tierRole(id: string): APIResolvedRole | null {
  const info = TIERS[Number(id) - ROLE_ID_BASE];
  return info ? { id, name: info.name, color: info.color } : null;
}
