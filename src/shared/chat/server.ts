import type { APIResolvedChannel, APIResolvedGuild } from "discord-mana";

import type { Pack } from "@/shared/bank/bankTypes";

export const SERVER: APIResolvedGuild = { id: "1", name: "Scrollback" };

const PACK_CHANNEL_BASE = 4000;

export function packChannelId(packIndex: number): string {
  return String(PACK_CHANNEL_BASE + packIndex);
}

export function packOfChannel(packs: readonly Pack[], channelId: string): Pack | undefined {
  return packs[Number(channelId) - PACK_CHANNEL_BASE];
}

export function resolveChannelIn(packs: readonly Pack[], channelId: string): APIResolvedChannel {
  const name = packOfChannel(packs, channelId)?.channel ?? "scrollback";
  return { id: channelId, name, type: 0, guild_id: SERVER.id };
}
