import type { ReactNode } from "react";
import styles from "./Timeline.module.css";

export interface TimelineEntry {
  id: string;
  author: string;
  timestamp: string;
  badge?: ReactNode;
  content: string;
  muted?: boolean;
}

export function Timeline({ entries }: { entries: readonly TimelineEntry[] }) {
  return (
    <ol className={styles.list}>
      {entries.map((entry) => (
        <li key={entry.id} className={styles.item}>
          <span
            className={`${styles.marker} ${entry.muted ? styles.markerMuted : ""}`}
            aria-hidden="true"
          />
          <div className={styles.header}>
            <span className={styles.author}>{entry.author}</span>
            {entry.badge}
            <span className="hrms-tabular">{entry.timestamp}</span>
          </div>
          <div className={styles.body}>{entry.content}</div>
        </li>
      ))}
    </ol>
  );
}
