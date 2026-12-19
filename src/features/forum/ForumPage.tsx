import { useNavigate } from "@tanstack/react-router";
import { ForumIcon, ForumPost } from "discord-mana";
import { useState } from "react";

import { useBank } from "@/shared/bank/useBank";
import { ChannelHeader } from "@/shared/layout/ChannelHeader";
import { ChannelPage } from "@/shared/layout/ChannelPage";
import { dailyNumber, dayKey } from "@/shared/localDate";
import { dailyRunId } from "@/shared/run/newRun";
import { type RunPost, usePosts } from "@/shared/run/runArchive";
import type { RunMode } from "@/shared/run/runState";
import { threadTitleOf } from "@/shared/run/threadTitle";
import { postLink, useStartRun } from "@/shared/run/useStartRun";

import { type ForumCard, forumCardOf, forumChannelOf } from "./forumPosts";
import styles from "./ForumPage.module.css";
import { ForumSearchCard } from "./ForumSearchCard";

type ForumPageProps = { mode: RunMode; packId: string | null };

function todayPost(posts: readonly RunPost[], today: string, now: number): RunPost {
  const id = dailyRunId(today);
  const title = threadTitleOf("daily", undefined, today);
  const empty: RunPost = {
    id,
    title,
    mode: "daily",
    packId: null,
    day: today,
    phase: "asking",
    promptCount: 7,
    startedAt: now,
    updatedAt: now,
    points: 0,
    lines: [],
  };
  return posts.find((post) => post.id === id) ?? empty;
}

function cardsOf({ mode, packId }: ForumPageProps, posts: readonly RunPost[], now: number) {
  if (mode === "daily") {
    const today = dayKey(new Date(now));
    const past = posts
      .filter((post) => post.mode === "daily" && post.day !== today)
      .toSorted((left, right) => right.day.localeCompare(left.day))
      .map((post, index) => forumCardOf(post, index + 1, false));
    // Days count from local midnight, so behind UTC the first daily may not exist yet.
    if (dailyNumber(today) < 1) return past;
    return [forumCardOf(todayPost(posts, today, now), 0, true), ...past];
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
  const navigate = useNavigate();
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
        <ol className={styles.list}>
          {cards.map((card: ForumCard) => (
            <li key={card.post.id} className={styles.card}>
              <ForumPost
                thread={card.thread}
                parentChannel={forumChannelOf(name)}
                firstMessage={card.firstMessage}
                readState={{ hasUnreads: card.post.phase !== "finished" }}
                now={new Date(now)}
                onClick={() => void navigate(postLink(card.post))}
              />
            </li>
          ))}
        </ol>
        {cards.length === 0 && <p className={styles.empty}>{emptyText(props.mode, query)}</p>}
      </div>
    </ChannelPage>
  );
}
