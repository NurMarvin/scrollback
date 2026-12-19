import { useNavigate } from "@tanstack/react-router";
import { CircleQuestionIcon } from "discord-mana";

import { avatarUrl, PEOPLE } from "@/shared/chat/people";

import styles from "./TitleBar.module.css";

export function TitleBar() {
  const navigate = useNavigate();
  return (
    <header className={styles.bar}>
      <div className={styles.title}>
        <img src={avatarUrl(PEOPLE.flake.id)} alt="" width={16} height={16} />
        Scrollback
      </div>
      <button
        type="button"
        className={styles.help}
        aria-label="How to play"
        onClick={() => navigate({ to: "/how-to-play" })}
      >
        <CircleQuestionIcon size="sm" color="currentColor" />
      </button>
    </header>
  );
}
