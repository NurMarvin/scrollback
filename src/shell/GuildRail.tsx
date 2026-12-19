import { useNavigate } from "@tanstack/react-router";
import { GuildIcon, ScrollerNone } from "discord-mana";

import { avatarUrl, PEOPLE } from "@/shared/chat/people";
import { SERVER } from "@/shared/chat/server";

import styles from "./GuildRail.module.css";

export function GuildRail() {
  const navigate = useNavigate();
  return (
    <nav className={styles.nav} aria-label="Servers">
      <ScrollerNone className={styles.rail}>
        <div className={styles.item}>
          <span className={styles.pill} aria-hidden />
          <GuildIcon
            guild={SERVER}
            iconSrc={avatarUrl(PEOPLE.flake.id)}
            size="Medium"
            active
            onClick={() => navigate({ to: "/" })}
          />
        </div>
      </ScrollerNone>
    </nav>
  );
}
