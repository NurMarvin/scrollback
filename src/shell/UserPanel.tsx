import { Avatar } from "discord-mana";
import { useState } from "react";

import { avatarUrl, PEOPLE } from "@/shared/chat/people";
import { dailyStreak, type Stats, useStats } from "@/shared/stats";

import { ProfileCard } from "./ProfileCard";
import styles from "./UserPanel.module.css";

function statusOf(stats: Stats, now: Date): string {
  if (stats.runs === 0) return "No runs yet";
  return `${dailyStreak(stats.dailyDays, now)} day streak · best ${stats.best}`;
}

export function UserPanel() {
  const [isOpen, setIsOpen] = useState(false);
  const [now] = useState(() => new Date());
  const stats = useStats();
  const summary = statusOf(stats, now);
  return (
    <section className={styles.panel} aria-label="Your profile">
      {isOpen && (
        <>
          <button
            type="button"
            className={styles.backdrop}
            aria-label="Close profile"
            onClick={() => setIsOpen(false)}
          />
          <div className={styles.popout}>
            <ProfileCard stats={stats} now={now} onClose={() => setIsOpen(false)} />
          </div>
        </>
      )}
      <button
        type="button"
        className={styles.account}
        aria-expanded={isOpen}
        onClick={() => setIsOpen(!isOpen)}
      >
        <Avatar src={avatarUrl(PEOPLE.you.id)} size="SIZE_32" status="online" aria-label="you" />
        <span className={styles.names}>
          <span className={styles.title}>you</span>
          <span className={styles.subtext}>{summary}</span>
        </span>
      </button>
    </section>
  );
}
