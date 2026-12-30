"use client";

import styles from "./FeedbackBanner.module.css";

export type FeedbackTone = "success" | "error" | "warning" | "info";

export interface FeedbackBannerProps {
  tone: FeedbackTone;
  title?: string;
  message: string;
  onDismiss?: () => void;
}

export function FeedbackBanner({
  tone,
  title,
  message,
  onDismiss,
}: FeedbackBannerProps) {
  const role = tone === "error" || tone === "warning" ? "alert" : "status";
  const ariaLive = tone === "error" || tone === "warning" ? "assertive" : "polite";

  return (
    <div
      className={`${styles.banner} ${styles[tone]}`}
      role={role}
      aria-live={ariaLive}
    >
      <div className={styles.content}>
        {title ? <span className={styles.title}>{title}</span> : null}
        <span className={styles.message}>{message}</span>
      </div>
      {onDismiss ? (
        <button
          type="button"
          className={styles.dismiss}
          onClick={onDismiss}
          aria-label="Dismiss message"
        >
          Dismiss
        </button>
      ) : null}
    </div>
  );
}
