import { useNavigate } from "@tanstack/react-router";
import { ForumPost, THREAD_PINNED_FLAG } from "discord-mana";
import { Fragment } from "react";

import { postLink } from "@/shared/run/useStartRun";

import { type ForumCard, forumChannelOf } from "./forumPosts";
import styles from "./ForumPage.module.css";

type ForumPostListProps = { cards: readonly ForumCard[]; forumName: string; now: number };

export function ForumPostList({ cards, forumName, now }: ForumPostListProps) {
  const navigate = useNavigate();
  const hasPinned = cards[0]?.thread.flags === THREAD_PINNED_FLAG;
  return (
    <ol className={styles.list}>
      {cards.map((card, index) => (
        <Fragment key={card.post.id}>
          {hasPinned && index === 1 && (
            <li className={styles.divider} role="separator">
              Earlier dailies
            </li>
          )}
          <li className={styles.card}>
            <ForumPost
              thread={card.thread}
              parentChannel={forumChannelOf(forumName)}
              firstMessage={card.firstMessage}
              readState={{ hasUnreads: card.post.phase !== "finished" }}
              now={new Date(now)}
              onClick={() => void navigate(postLink(card.post))}
            />
          </li>
        </Fragment>
      ))}
    </ol>
  );
}
