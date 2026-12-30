"use client";

import type { ReactNode } from "react";
import { ActionButton } from "./ActionButton";
import styles from "./StateViews.module.css";

export function LoadingState({
  label = "Loading data…",
  compact = false,
}: {
  label?: string;
  compact?: boolean;
}) {
  return (
    <div
      className={`${styles.container} ${compact ? styles.compact : ""}`}
      role="status"
      aria-live="polite"
    >
      <span className={styles.spinner} aria-hidden="true" />
      <p className={styles.message}>{label}</p>
    </div>
  );
}

export function EmptyState({
  title,
  description,
  action,
  compact = false,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
  compact?: boolean;
}) {
  return (
    <div className={`${styles.container} ${compact ? styles.compact : ""}`}>
      <h3 className={styles.title}>{title}</h3>
      {description ? <p className={styles.message}>{description}</p> : null}
      {action ? <div className={styles.action}>{action}</div> : null}
    </div>
  );
}

export function ErrorState({
  title = "Unable to load data",
  message,
  onRetry,
  action,
  compact = false,
}: {
  title?: string;
  message: string;
  onRetry?: () => void;
  action?: ReactNode;
  compact?: boolean;
}) {
  return (
    <div
      className={`${styles.container} ${styles.errorBorder} ${compact ? styles.compact : ""}`}
      role="alert"
    >
      <h3 className={styles.title}>{title}</h3>
      <p className={styles.message}>{message}</p>
      {onRetry ? (
        <div className={styles.action}>
          <ActionButton variant="secondary" size="sm" onClick={onRetry}>
            Try again
          </ActionButton>
        </div>
      ) : null}
      {action ? <div className={styles.action}>{action}</div> : null}
    </div>
  );
}
