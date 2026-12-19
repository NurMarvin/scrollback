import { HeaderBar, type HeaderBarIconProps, MenuIcon } from "discord-mana";
import { type ReactNode, useContext } from "react";

import styles from "./ChannelHeader.module.css";
import { MobileNavContext } from "./mobileNav";

type ChannelHeaderProps = {
  icon: HeaderBarIconProps["icon"];
  name: string;
  topic?: string;
  leading?: ReactNode;
  toolbar?: ReactNode;
};

function MenuButton() {
  const openNav = useContext(MobileNavContext);
  return (
    <HeaderBar.Icon
      className={styles.mobileOnly}
      icon={MenuIcon}
      tooltip="Channels"
      onClick={openNav}
    />
  );
}

export function ChannelHeader({ icon, name, topic, leading, toolbar }: ChannelHeaderProps) {
  return (
    <HeaderBar toolbar={toolbar} innerClassName={styles.inner} aria-label={name}>
      {leading ?? <MenuButton />}
      <HeaderBar.ChannelIcon icon={icon} aria-hidden />
      <HeaderBar.Title>{name}</HeaderBar.Title>
      {topic && (
        <>
          <HeaderBar.Divider className={styles.desktopOnly} />
          <span className={`${styles.topic} ${styles.desktopOnly}`}>{topic}</span>
        </>
      )}
    </HeaderBar>
  );
}
