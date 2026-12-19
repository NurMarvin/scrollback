import {
  MessageMarkdownRendererContext,
  MessageResolversContext,
  renderMessageMarkdown,
  UserPopout,
  useMessageResolvers,
} from "discord-mana";
import { useMemo } from "react";

import { apiUser, avatarUrl, PEOPLE } from "@/shared/chat/people";
import { SERVER } from "@/shared/chat/server";
import { tierRole, tierRoleId } from "@/shared/chat/tierRoles";
import { monthYear } from "@/shared/localDate";
import { dateAtDepth } from "@/shared/run/scrollDepth";
import { dailyStreak, type Stats } from "@/shared/stats";
import { TIERS, type Tier, tierInfo } from "@/shared/tiers";

type ProfileCardProps = { stats: Stats; now: Date; onClose: () => void };

const PERFECT_RUN = 7 * 100;

function earnedTiers(stats: Stats): Tier[] {
  return TIERS.map((_info, tier) => tier as Tier)
    .filter((tier) => tier > 0 && (stats.tierCounts[tier] ?? 0) > 0)
    .toReversed();
}

function bioOf(stats: Stats): string {
  if (stats.runs === 0) return "Hasn't scrolled back yet.\nPlay **#daily** to start a streak.";
  const average = Math.round(stats.points / stats.runs);
  const found = earnedTiers(stats)
    .map((tier) => `${tierInfo(tier).square} **${stats.tierCounts[tier]}**`)
    .join("  ");
  return [
    `**Best run** ${stats.best} · **Average** ${average}`,
    found && `*Answers found*\n${found}`,
  ]
    .filter(Boolean)
    .join("\n");
}

function activityOf(stats: Stats, now: Date) {
  const runs = `${stats.runs} ${stats.runs === 1 ? "run" : "runs"}`;
  const streak = `${dailyStreak(stats.dailyDays, now)} day streak`;
  const deepest = monthYear(dateAtDepth(stats.best / PERFECT_RUN, now));
  return {
    type: 0,
    name: "Scrollback",
    application_id: PEOPLE.flake.id,
    details: `${runs} · ${streak}`,
    state: `Deepest scroll: ${deepest}`,
  };
}

export function ProfileCard({ stats, now, onClose }: ProfileCardProps) {
  const tiers = earnedTiers(stats);
  const color = tierInfo(tiers[0] ?? 0).color;
  const parent = useMessageResolvers();
  const resolvers = useMemo(
    () => ({ ...parent, getApplicationIconURL: () => avatarUrl(PEOPLE.flake.id) }),
    [parent],
  );
  const user = {
    ...apiUser(PEOPLE.you),
    avatar_url: avatarUrl(PEOPLE.you.id),
    accent_color: color,
  };
  return (
    <MessageResolversContext value={resolvers}>
      <MessageMarkdownRendererContext value={renderMessageMarkdown}>
        <UserPopout
          user={user}
          guildId="1"
          guild={SERVER}
          profile={{
            user,
            user_profile: {
              bio: bioOf(stats),
              accent_color: color,
              theme_colors: [color, 0x1a1a1e],
            },
          }}
          roles={tiers.flatMap((tier) => tierRole(tierRoleId(tier)) ?? [])}
          activities={stats.runs > 0 ? [activityOf(stats, now)] : []}
          presence={{ status: "online", activities: [] }}
          closePopout={onClose}
          disableUserProfileLink
        />
      </MessageMarkdownRendererContext>
    </MessageResolversContext>
  );
}
