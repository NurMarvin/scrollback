import {
  type APIForumChannel,
  type APIMessage,
  type APIThreadChannel,
  THREAD_PINNED_FLAG,
} from "discord-mana";

import { apiUser, PEOPLE } from "@/shared/chat/people";
import type { RunPost } from "@/shared/run/runArchive";
import { threadTitleOf } from "@/shared/run/threadTitle";
import { tierInfo } from "@/shared/tiers";

export type ForumCard = { post: RunPost; thread: APIThreadChannel; firstMessage: APIMessage };

const TAGS = { finished: "1", playing: "2" } as const;

export function forumChannelOf(name: string): APIForumChannel {
  return {
    id: "15",
    type: 15,
    name,
    available_tags: [
      { id: TAGS.finished, name: "Finished", moderated: true, emoji_id: null, emoji_name: "✅" },
      { id: TAGS.playing, name: "In progress", moderated: true, emoji_id: null, emoji_name: "⏳" },
    ],
  };
}

function previewOf(post: RunPost): string {
  if (post.lines.length === 0) {
    if (post.mode !== "daily") return "Seven random prompts. Nothing answered yet.";
    return "Seven prompts about Discord, the same for everyone that day.";
  }
  const squares = post.lines.map((line) => tierInfo(line.tier).square).join("");
  if (post.phase !== "finished") return `${squares} · ${post.lines.length} of ${post.promptCount}`;
  return `${squares} · ${post.points} points`;
}

function tagsOf(post: RunPost): string[] {
  if (post.lines.length === 0) return [];
  return [post.phase === "finished" ? TAGS.finished : TAGS.playing];
}

export function forumCardOf(post: RunPost, position: number, isPinned: boolean): ForumCard {
  const id = String(20_000 + position);
  const created = new Date(post.updatedAt).toISOString();
  const isArchived = post.phase === "finished";
  const author = post.mode === "daily" ? PEOPLE.flake : PEOPLE.you;
  const thread: APIThreadChannel = {
    id,
    type: 11,
    parent_id: "15",
    name: post.mode === "daily" ? threadTitleOf("daily", undefined, post.day) : post.title,
    owner_id: author.id,
    message_count: post.lines.length,
    flags: isPinned ? THREAD_PINNED_FLAG : 0,
    applied_tags: tagsOf(post),
    thread_metadata: {
      archived: isArchived,
      locked: isArchived,
      auto_archive_duration: 1440,
      archive_timestamp: created,
      create_timestamp: created,
    },
  };
  const firstMessage: APIMessage = {
    id,
    channel_id: id,
    type: 0,
    content: previewOf(post),
    timestamp: created,
    edited_timestamp: null,
    author: apiUser(author),
  };
  return { post, thread, firstMessage };
}
