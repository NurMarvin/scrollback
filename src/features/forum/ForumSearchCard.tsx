import { Button, ChatPlusIcon, MagnifyingGlassIcon } from "discord-mana";

import styles from "./ForumPage.module.css";

type ForumSearchCardProps = {
  query: string;
  canPost: boolean;
  onQuery: (query: string) => void;
  onNewPost: (title: string) => void;
};

export function ForumSearchCard({ query, canPost, onQuery, onNewPost }: ForumSearchCardProps) {
  return (
    <div className={styles.searchCard}>
      <MagnifyingGlassIcon size="custom" width={26} height={26} color="currentColor" />
      <input
        className={styles.searchInput}
        value={query}
        placeholder={canPost ? "Search or create a post..." : "Search posts"}
        aria-label={canPost ? "Search or create a post" : "Search posts"}
        onChange={(event) => onQuery(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === "Enter" && canPost) onNewPost(query.trim());
        }}
      />
      {canPost && (
        <Button
          variant="primary"
          size="sm"
          icon={ChatPlusIcon}
          text="New Post"
          onClick={() => onNewPost(query.trim())}
        />
      )}
    </div>
  );
}
