import { Link, useLocation } from "@tanstack/react-router";
import { ChevronSmallDownIcon, CircleQuestionIcon, ForumIcon, ScrollerThin } from "discord-mana";
import { type ReactNode, useState } from "react";

import { useBank } from "@/shared/bank/useBank";
import { dayKey } from "@/shared/localDate";
import { dailyRunId } from "@/shared/run/newRun";
import { usePosts } from "@/shared/run/runArchive";
import { threadTitleOf } from "@/shared/run/threadTitle";
import { useStats } from "@/shared/stats";

import styles from "./ChannelSidebar.module.css";

type ChannelIcon = typeof ForumIcon;

type ChannelLinkProps = {
  to: "/" | "/unlimited" | "/packs/$packId" | "/how-to-play";
  params?: Record<string, string>;
  name: string;
  Icon: ChannelIcon;
  isUnread?: boolean;
  thread?: string;
  onPick: () => void;
};

function ThreadSpine() {
  return (
    <svg
      className={styles.spine}
      width="10"
      height="19"
      viewBox="0 0 10 19"
      fill="none"
      aria-hidden
    >
      <path
        d="M0 13H2c0 1.6569 1.3432 3 3 3v2c-2.7614 0-5-2.2386-5-7ZM0 2H2V13H0V2ZM2 2H0C0 1.4477.4477 1 1 1c.5523 0 1 .4477 1 1Z"
        fill="currentColor"
      />
      <path d="M6 18V16H9v2H6Zm3 0V16s1 0 1 1-1 1-.989 1.004ZM6 16v2H5V16H6Z" fill="currentColor" />
    </svg>
  );
}

function ThreadRow({ name }: { name: string }) {
  return (
    <li className={styles.threads}>
      <ul className={styles.list}>
        <div className={styles.spineBorder} />
        <li className={styles.threadItem}>
          <ThreadSpine />
          <div className={styles.threadWrapper}>
            <span className={`${styles.link} ${styles.selected}`} aria-current="page">
              <span className={styles.name}>{name}</span>
            </span>
          </div>
        </li>
      </ul>
    </li>
  );
}

function ChannelLink(props: ChannelLinkProps) {
  const { to, params, name, Icon, isUnread = false, thread, onPick } = props;
  const linkClass = isUnread ? `${styles.link} ${styles.unreadLink}` : styles.link;
  const activeClass = thread ? linkClass : `${styles.link} ${styles.selected}`;
  return (
    <>
      <li className={styles.row}>
        {isUnread && <span className={styles.unread} aria-hidden />}
        <Link
          to={to}
          params={params}
          onClick={onPick}
          className={linkClass}
          activeProps={{ className: activeClass }}
          activeOptions={{ exact: true }}
        >
          <span className={styles.icon}>
            <Icon size="custom" width={20} height={20} color="currentColor" />
          </span>
          <span className={styles.name}>{name}</span>
        </Link>
      </li>
      {thread && <ThreadRow name={thread} />}
    </>
  );
}

function Category({ title, children }: { title: string; children: ReactNode }) {
  const [isOpen, setIsOpen] = useState(true);
  return (
    <li>
      <button
        type="button"
        className={styles.category}
        aria-expanded={isOpen}
        onClick={() => setIsOpen(!isOpen)}
      >
        {title}
        <ChevronSmallDownIcon
          size="xs"
          color="currentColor"
          className={isOpen ? undefined : styles.closed}
        />
      </button>
      {isOpen && <ul className={styles.list}>{children}</ul>}
    </li>
  );
}

type OpenPost = { forum: string; title: string };

// A post path is its forum's path plus one more segment: /daily/<day>, /unlimited/<run>, /packs/<pack>/<run>.
function postAt(pathname: string): { forum: string; id: string; day?: string } | null {
  const [kind, first, second] = pathname.split("/").filter(Boolean);
  if (kind === "daily" && first) return { forum: "/", id: dailyRunId(first), day: first };
  if (kind === "unlimited" && first) return { forum: "/unlimited", id: first };
  if (kind === "packs" && first && second) return { forum: `/packs/${first}`, id: second };
  return null;
}

function useOpenPost(pathname: string): OpenPost | null {
  const posts = usePosts();
  const open = postAt(pathname);
  if (open === null) return null;
  if (open.day) return { forum: open.forum, title: threadTitleOf("daily", undefined, open.day) };
  const saved = posts.find((post) => post.id === open.id)?.title;
  return { forum: open.forum, title: saved ?? "Unlimited run" };
}

type ThreadAt = (forum: string) => string | undefined;

function PlayChannels({ threadAt, onPick }: { threadAt: ThreadAt; onPick: () => void }) {
  const stats = useStats();
  const [today] = useState(() => dayKey(new Date()));
  return (
    <Category title="Play">
      <ChannelLink
        to="/"
        name="daily"
        Icon={ForumIcon}
        isUnread={!stats.dailyDays.includes(today)}
        thread={threadAt("/")}
        onPick={onPick}
      />
      <ChannelLink
        to="/unlimited"
        name="unlimited"
        Icon={ForumIcon}
        thread={threadAt("/unlimited")}
        onPick={onPick}
      />
    </Category>
  );
}

function PackChannels({ threadAt, onPick }: { threadAt: ThreadAt; onPick: () => void }) {
  const bank = useBank();
  return (
    <Category title="Packs">
      {bank.packs.map((pack) => (
        <ChannelLink
          key={pack.id}
          to="/packs/$packId"
          params={{ packId: pack.id }}
          name={pack.channel}
          Icon={ForumIcon}
          thread={threadAt(`/packs/${pack.id}`)}
          onPick={onPick}
        />
      ))}
    </Category>
  );
}

export function ChannelSidebar({ onPick }: { onPick: () => void }) {
  const { pathname } = useLocation();
  const openPost = useOpenPost(pathname);
  const threadAt: ThreadAt = (forum) => (openPost?.forum === forum ? openPost.title : undefined);
  return (
    <nav className={styles.sidebar} aria-label="Channels">
      <header className={styles.header}>
        <h2>Scrollback</h2>
      </header>
      <ScrollerThin className={styles.scroller} fade>
        <ul className={styles.list}>
          <ChannelLink
            to="/how-to-play"
            name="How To Play"
            Icon={CircleQuestionIcon}
            onPick={onPick}
          />
          <li className={styles.sectionDivider} role="separator" />
          <PlayChannels threadAt={threadAt} onPick={onPick} />
          <PackChannels threadAt={threadAt} onPick={onPick} />
        </ul>
      </ScrollerThin>
    </nav>
  );
}
