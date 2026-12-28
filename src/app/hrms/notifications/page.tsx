"use client";

import { useCallback, useEffect, useState } from "react";
import {
  hrmsClientGet,
  hrmsClientPost,
  HrmsClientError,
} from "@/lib/hrms-api-client";
import type { Notification } from "@/types/hrms";
import styles from "./notifications.module.css";

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState<Set<string>>(new Set());
  const [error, setError] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [notificationsData, countData] = await Promise.all([
        hrmsClientGet<{ content: Notification[] }>("/me/notifications"),
        hrmsClientGet<{ unread: number }>("/me/notifications/unread-count"),
      ]);
      setNotifications(notificationsData.content ?? []);
      setUnreadCount(countData.unread ?? 0);
    } catch (err) {
      if (err instanceof HrmsClientError) {
        setError(err.message ?? "Unable to load notifications.");
      } else if (err instanceof Error) {
        setError(err.message ?? "Unable to load notifications.");
      } else {
        setError("Unable to load notifications.");
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      void loadData();
    }, 0);
    return () => clearTimeout(timer);
  }, [loadData]);

  async function markRead(notificationId: string) {
    setSubmitting((prev) => new Set([...prev, notificationId]));
    try {
      await hrmsClientPost<Notification>(`/me/notifications/${encodeURIComponent(notificationId)}/read`, {});
      setNotifications((prev) =>
        prev.map((n) =>
          n.id === notificationId ? { ...n, readAt: new Date().toISOString() } : n,
        ),
      );
      setUnreadCount((prev) => Math.max(0, prev - 1));
    } catch (err) {
      if (err instanceof Error) {
        setError(err.message ?? "Unable to mark as read.");
      } else {
        setError("Unable to mark as read.");
      }
    } finally {
      setSubmitting((prev) => {
        const next = new Set(prev);
        next.delete(notificationId);
        return next;
      });
    }
  }

  async function markAllRead() {
    setSubmitting((prev) => new Set([...prev, "__all__"]));
    try {
      await hrmsClientPost<{ updated: number }>("/me/notifications/read-all", {});
      const now = new Date().toISOString();
      setNotifications((prev) =>
        prev.map((n) => ({ ...n, readAt: now })),
      );
      setUnreadCount(0);
    } catch (err) {
      if (err instanceof Error) {
        setError(err.message ?? "Unable to mark all as read.");
      } else {
        setError("Unable to mark all as read.");
      }
    } finally {
      setSubmitting((prev) => {
        const next = new Set(prev);
        next.delete("__all__");
        return next;
      });
    }
  }

  if (loading) {
    return <LoadingState />;
  }

  if (error) {
    return <ErrorState error={error} onRetry={loadData} />;
  }

  return (
    <div className={styles.notificationsPage}>
      <div className={styles.header}>
        <div>
          <h1>Notifications</h1>
          <p>Your activity feed and system notifications.</p>
        </div>
        <div className={styles.headerActions}>
          {unreadCount > 0 && (
            <button
              type="button"
              onClick={markAllRead}
              disabled={submitting.has("__all__")}
              className={styles.markAllButton}
            >
              Mark all as read ({unreadCount})
            </button>
          )}
        </div>
      </div>

      {error && <div className={styles.errorInline} role="alert">{error}</div>}

      <section className={styles.notificationsSection} aria-label="Notifications">
        <div className={styles.countBadge}>
          {unreadCount} unread
        </div>
        {notifications.length === 0 ? (
          <p className={styles.empty}>No notifications.</p>
        ) : (
          <div className={styles.notificationsList}>
            {notifications.map((n) => (
              <NotificationItem
                key={n.id}
                notification={n}
                onMarkRead={markRead}
                submitting={submitting.has(n.id)}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

function LoadingState() {
  return (
    <div className={styles.loadingState}>
      <p>Loading notifications...</p>
    </div>
  );
}

function ErrorState({ error, onRetry }: { error: string; onRetry: () => void }) {
  return (
    <div className={styles.errorState}>
      <h2>Unable to load notifications</h2>
      <p>{error}</p>
      <button type="button" onClick={onRetry}>Try again</button>
    </div>
  );
}

function NotificationItem({
  notification,
  onMarkRead,
  submitting,
}: {
  notification: Notification;
  onMarkRead: (id: string) => void;
  submitting: boolean;
}) {
  const isRead = notification.readAt !== null;
  return (
    <div
      className={`${styles.notificationItem} ${!isRead ? styles.unread : ""}`}
      onClick={() => !isRead && onMarkRead(notification.id)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          if (!isRead) onMarkRead(notification.id);
        }
      }}
    >
      <div className={styles.notificationContent}>
        <h3 className={styles.notificationTitle}>{notification.title}</h3>
        {notification.message && (
          <p className={styles.notificationMessage}>{notification.message}</p>
        )}
        <div className={styles.notificationMeta}>
          <span>{new Date(notification.createdAt).toLocaleDateString()}</span>
          {notification.notificationType && (
            <span>{notification.notificationType}</span>
          )}
          <span className={styles.readStatus}>
            {isRead ? "Read" : "Unread"}
          </span>
        </div>
      </div>
      {!isRead && (
        <button
          type="button"
          className={styles.markReadButton}
          onClick={(e) => {
            e.stopPropagation();
            onMarkRead(notification.id);
          }}
          disabled={submitting}
        >
          {submitting ? "…" : "Mark read"}
        </button>
      )}
    </div>
  );
}
