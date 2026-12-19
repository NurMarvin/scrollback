import { Outlet } from "@tanstack/react-router";
import { Suspense, useState } from "react";

import { MobileNavContext } from "@/shared/layout/mobileNav";

import { ChannelSidebar } from "./ChannelSidebar";
import { GuildRail } from "./GuildRail";
import styles from "./Shell.module.css";
import { TitleBar } from "./TitleBar";
import { UserPanel } from "./UserPanel";

export function Shell() {
  const [isNavOpen, setIsNavOpen] = useState(false);
  return (
    <div className={styles.app} data-nav-open={isNavOpen}>
      <TitleBar />
      <div className={styles.sidebar}>
        <GuildRail />
        <Suspense fallback={<div className={styles.placeholder} />}>
          <ChannelSidebar onPick={() => setIsNavOpen(false)} />
        </Suspense>
        <UserPanel />
      </div>
      <main className={styles.page}>
        <MobileNavContext value={() => setIsNavOpen(true)}>
          <Suspense fallback={<p className={styles.loading}>Loading the answer bank…</p>}>
            <Outlet />
          </Suspense>
        </MobileNavContext>
      </main>
    </div>
  );
}
