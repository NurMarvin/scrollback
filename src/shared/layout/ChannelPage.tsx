import { ScrollerAuto } from "discord-mana";
import type { ReactNode } from "react";

import styles from "./ChannelPage.module.css";

type ChannelPageProps = { header: ReactNode; children: ReactNode; footer?: ReactNode };

export function ChannelPage({ header, children, footer }: ChannelPageProps) {
  return (
    <section className={styles.page}>
      {header}
      <ScrollerAuto className={styles.body}>{children}</ScrollerAuto>
      {footer && <div className={styles.footer}>{footer}</div>}
    </section>
  );
}
