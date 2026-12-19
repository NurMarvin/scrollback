import { type APIMessage, ChannelTextArea, ChannelWelcome, CircleQuestionIcon } from "discord-mana";

import type { Pack } from "@/shared/bank/bankTypes";
import { useBank } from "@/shared/bank/useBank";
import { apiUser, PEOPLE } from "@/shared/chat/people";
import { packChannelId } from "@/shared/chat/server";
import { tierRoleId } from "@/shared/chat/tierRoles";
import { ChannelHeader } from "@/shared/layout/ChannelHeader";
import { ChannelMessages } from "@/shared/layout/ChannelMessages";
import { ChannelPage } from "@/shared/layout/ChannelPage";
import { SECONDS_PER_PROMPT } from "@/shared/run/runState";
import { type Tier, tierInfo } from "@/shared/tiers";

function tierLine(tier: Exclude<Tier, 0>): string {
  const info = tierInfo(tier);
  return `<@&${tierRoleId(tier)}> **${info.points} points** · ${info.meaning}`;
}

function ruleTexts(packs: readonly Pack[]): string[] {
  const tiers = ([6, 5, 4, 3, 2, 1] as const).map(tierLine).join("\n");
  const packList = packs
    .map((pack, index) => `<#${packChannelId(index)}> · ${pack.prompts.length} prompts`)
    .join("\n");
  return [
    `## How a run works\nEach run is a thread with me. I ask you to name something from Discord: a Vencord plugin, a dead client mod, a removed feature, a Gateway intent, a famous bot. You have ${SECONDS_PER_PROMPT} seconds. Type an answer and press Enter. A wrong guess gets a ❌ and costs nothing but time, so keep going until one lands, or press Pass.`,
    `## Rarer answers dig deeper\nEvery accepted answer comes with a role. Rarer roles score more, and your points scroll the history channel back toward May 2015. A perfect run of seven reaches the first day.\n${tiers}`,
    `## Spelling\nCase, spaces and punctuation don't matter. A typo or two is forgiven on longer names when only one answer is that close. Words like "the", "Discord" and "plugin" are optional, and old names and abbreviations count.`,
    `## Where rarity comes from\nNo player counts sit behind the roles. Each was set by hand from how well known the answer is, and every reveal tells you why the answer counts.`,
    `## Packs\nPlay one topic on its own from the **Packs** category:\n${packList}`,
    `## Help out\nScrollback is open source. Spot a wrong fact or a missing answer? Pull requests are welcome on [GitHub](https://github.com/NurMarvin/scrollback).`,
    `-# Unofficial fan game. Not made by, endorsed by or affiliated with Discord Inc.`,
  ];
}

function ruleMessages(packs: readonly Pack[]): APIMessage[] {
  const posted = new Date(2026, 11, 19, 12);
  return ruleTexts(packs).map((content, index) => ({
    id: String(300 + index),
    channel_id: "3",
    type: 0,
    content,
    timestamp: posted.toISOString(),
    edited_timestamp: null,
    author: apiUser(PEOPLE.flake),
  }));
}

export function RulesPage() {
  const bank = useBank();
  return (
    <ChannelPage
      header={
        <ChannelHeader icon={CircleQuestionIcon} name="How To Play" topic="Read this first." />
      }
      footer={
        <ChannelTextArea
          disabled
          placeholder="You do not have permission to send messages in this channel."
        />
      }
    >
      <ChannelWelcome channel={{ id: "3", name: "How To Play", type: 0 }} />
      <ChannelMessages messages={ruleMessages(bank.packs)} />
    </ChannelPage>
  );
}
