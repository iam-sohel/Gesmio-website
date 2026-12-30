import { humanizeEnum } from "@/lib/hrms-format";
import styles from "./StatusBadge.module.css";

export type StatusTone = "positive" | "info" | "warn" | "danger" | "neutral";

const STATUS_TONE_MAP: Record<string, StatusTone> = {
  // Attendance
  PRESENT: "positive",
  CHECKED_IN: "info",
  LATE: "warn",
  HALF_DAY: "warn",
  ABSENT: "danger",
  ON_LEAVE: "info",

  // Leave
  APPROVED: "positive",
  PENDING: "warn",
  REJECTED: "danger",
  CANCELLED: "neutral",

  // Tasks
  TODO: "neutral",
  IN_PROGRESS: "warn",
  IN_REVIEW: "info",
  BLOCKED: "danger",
  DONE: "positive",

  // Projects
  PLANNED: "neutral",
  ACTIVE: "positive",
  ON_HOLD: "warn",
  COMPLETED: "positive",

  // Support tickets
  OPEN: "info",
  RESOLVED: "positive",
  CLOSED: "neutral",

  // Priorities
  LOW: "neutral",
  MEDIUM: "info",
  HIGH: "warn",
  URGENT: "danger",
  CRITICAL: "danger",
};

export interface StatusBadgeProps {
  value: string;
  label?: string;
  tone?: StatusTone;
  showDot?: boolean;
}

export function resolveStatusTone(value: string): StatusTone {
  return STATUS_TONE_MAP[value.toUpperCase()] ?? "neutral";
}

export function StatusBadge({
  value,
  label,
  tone,
  showDot = false,
}: StatusBadgeProps) {
  const resolved = tone ?? resolveStatusTone(value);
  return (
    <span className={`${styles.badge} ${styles[resolved]}`}>
      {showDot ? <span className={styles.dot} aria-hidden="true" /> : null}
      {label ?? humanizeEnum(value)}
    </span>
  );
}
