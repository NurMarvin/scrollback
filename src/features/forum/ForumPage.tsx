import { ForumIcon } from "discord-mana";
import { useState } from "react";

import { useBank } from "@/shared/bank/useBank";
import { ChannelHeader } from "@/shared/layout/ChannelHeader";
import { ChannelPage } from "@/shared/layout/ChannelPage";
import { dailyNumber, dateOfKey, dayKey, previousDay } from "@/shared/localDate";
import { dailyRunId } from "@/shared/run/newRun";
import { type RunPost, usePosts } from "@/shared/run/runArchive";
import type { RunMode } from "@/shared/run/runState";
import { threadTitleOf } from "@/shared/run/threadTitle";
import { useStartRun } from "@/shared/run/useStartRun";

import { forumCardOf } from "./forumPosts";
import styles from "./ForumPage.module.css";
import { ForumPostList } from "./ForumPostList";
import { ForumSearchCard } from "./ForumSearchCard";

type ForumPageProps = { mode: RunMode; packId: string | null };

// Every day since Daily #1 has a post, played or not; an unplayed one dates from that midnight.
function dailyPost(posts: readonly RunPost[], day: string): RunPost {
  const id = dailyRunId(day);
  const posted = dateOfKey(day).getTime();
  const empty: RunPost = {
    id,
    title: threadTitleOf("daily", undefined, day),
    mode: "daily",
    packId: null,
    day,
    phase: "asking",
    promptCount: 7,
    startedAt: posted,
    updatedAt: posted,
    points: 0,
    lines: [],
  };
  return posts.find((post) => post.id === id) ?? empty;
}

function dailyDaysUpTo(today: string): string[] {
  const days: string[] = [];
  for (let date = dateOfKey(today); dailyNumber(dayKey(date)) >= 1; date = previousDay(date)) {
    days.push(dayKey(date));
  }
  return days;
}

function cardsOf({ mode, packId }: ForumPageProps, posts: readonly RunPost[], now: number) {
  if (mode === "daily") {
    const days = dailyDaysUpTo(dayKey(new Date(now)));
    return days.map((day, index) => forumCardOf(dailyPost(posts, day), index, index === 0));
  }
  const own = posts.filter((post) => post.mode === mode && post.packId === packId);
  return own.map((post, index) => forumCardOf(post, index, false));
}

function emptyText(mode: RunMode, query: string): string {
  if (query) return "No posts match your search.";
  if (mode === "daily") return "Flake posts Daily #1 at midnight, your time.";
  return "No runs yet. Press New Post to start one.";
}

export function ForumPage(props: ForumPageProps) {
  const pack = useBank().packs.find((candidate) => candidate.id === props.packId);
  const posts = usePosts();
  const startRun = useStartRun();
  const [now] = useState(() => Date.now());
  const [query, setQuery] = useState("");
  const name = pack?.channel ?? props.mode;
  const canPost = props.mode !== "daily";
  const cards = cardsOf(props, posts, now).filter((card) =>
    card.post.title.toLowerCase().includes(query.trim().toLowerCase()),
  );
  const newPost = (title: string) =>
    startRun({
      mode: "unlimited",
      packId: props.packId,
      title: title || threadTitleOf("unlimited", pack, ""),
    });
  const topic = canPost
    ? `Start a post to play seven ${pack ? pack.name : "random"} prompts.`
    : "Flake posts a new daily every midnight.";
  return (
    <ChannelPage header={<ChannelHeader icon={ForumIcon} name={name} topic={topic} />}>
      <div className={styles.content}>
        <div className={styles.headerRow}>
          <ForumSearchCard query={query} canPost={canPost} onQuery={setQuery} onNewPost={newPost} />
        </div>
        <ForumPostList cards={cards} forumName={name} now={now} />
        {cards.length === 0 && <p className={styles.empty}>{emptyText(props.mode, query)}</p>}
      </div>
    </ChannelPage>
  );
}
