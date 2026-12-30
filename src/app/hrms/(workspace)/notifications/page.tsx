"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useHrmsWorkspace } from "@/components/hrms/HrmsWorkspaceContext";
import {
  ActionButton,
  EmptyState,
  ErrorState,
  FeedbackBanner,
  FilterSelect,
  FilterToolbar,
  LoadingState,
  PageHeader,
  SearchInput,
  StatusBadge,
} from "@/components/hrms/ui";
import { hrmsClientGet, hrmsClientPost } from "@/lib/hrms-api-client";
import {
  formatDateTime,
  humanizeEnum,
  shortId,
} from "@/lib/hrms-format";
import type { Notification, PageResponse } from "@/types/hrms";
import styles from "./notifications.module.css";

type ReadFilter = "ALL" | "UNREAD" | "READ";
type SortOrder = "NEWEST" | "OLDEST" | "UNREAD_FIRST";

const SORT_OPTIONS = [
  { value: "NEWEST", label: "Newest first" },
  { value: "OLDEST", label: "Oldest first" },
  { value: "UNREAD_FIRST", label: "Unread first" },
] as const;

export default function NotificationsPage() {
  const { setUnreadCount } = useHrmsWorkspace();

  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [totalElements, setTotalElements] = useState(0);
  const [unreadCount, setLocalUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{
    tone: "success" | "error";
    message: string;
  } | null>(null);

  const [readFilter, setReadFilter] = useState<ReadFilter>("ALL");
  const [search, setSearch] = useState("");
  const [sortOrder, setSortOrder] = useState<SortOrder>("NEWEST");
  const [busyIds, setBusyIds] = useState<Set<string>>(new Set());
  const [markingAll, setMarkingAll] = useState(false);

  const syncUnread = useCallback(
    (count: number) => {
      const safe = Math.max(0, count);
      setLocalUnreadCount(safe);
      setUnreadCount(safe);
    },
    [setUnreadCount],
  );

  const loadData = useCallback(
    async (showSpinner = false) => {
      if (showSpinner) setLoading(true);
      setLoadError(null);
      try {
        const [feedRes, countRes] = await Promise.all([
          hrmsClientGet<PageResponse<Notification>>("/me/notifications"),
          hrmsClientGet<{ unread: number }>("/me/notifications/unread-count"),
        ]);
        const list = Array.isArray(feedRes.content) ? feedRes.content : [];
        setNotifications(list);
        setTotalElements(
          typeof feedRes.totalElements === "number"
            ? feedRes.totalElements
            : list.length,
        );
        syncUnread(typeof countRes.unread === "number" ? countRes.unread : 0);
      } catch (err) {
        setLoadError(extractMessage(err));
      } finally {
        setLoading(false);
      }
    },
    [syncUnread],
  );

  useEffect(() => {
    let active = true;
    async function init() {
      try {
        const [feedRes, countRes] = await Promise.all([
          hrmsClientGet<PageResponse<Notification>>("/me/notifications"),
          hrmsClientGet<{ unread: number }>("/me/notifications/unread-count"),
        ]);
        if (!active) return;
        const list = Array.isArray(feedRes.content) ? feedRes.content : [];
        setNotifications(list);
        setTotalElements(
          typeof feedRes.totalElements === "number"
            ? feedRes.totalElements
            : list.length,
        );
        syncUnread(typeof countRes.unread === "number" ? countRes.unread : 0);
        setLoadError(null);
      } catch (err) {
        if (!active) return;
        setLoadError(extractMessage(err));
      } finally {
        if (active) setLoading(false);
      }
    }
    void init();
    return () => {
      active = false;
    };
  }, [syncUnread]);

  async function markRead(notificationId: string) {
    setFeedback(null);
    setBusyIds((prev) => new Set([...prev, notificationId]));
    try {
      const updated = await hrmsClientPost<Notification>(
        `/me/notifications/${encodeURIComponent(notificationId)}/read`,
        {},
      );
      setNotifications((prev) =>
        prev.map((item) => (item.id === notificationId ? updated : item)),
      );
      try {
        const countRes = await hrmsClientGet<{ unread: number }>(
          "/me/notifications/unread-count",
        );
        syncUnread(typeof countRes.unread === "number" ? countRes.unread : 0);
      } catch {
        await loadData(false);
      }
      setFeedback({ tone: "success", message: "Notification marked as read." });
    } catch (err) {
      setFeedback({ tone: "error", message: extractMessage(err) });
    } finally {
      setBusyIds((prev) => {
        const next = new Set(prev);
        next.delete(notificationId);
        return next;
      });
    }
  }

  async function markAllRead() {
    setFeedback(null);
    setMarkingAll(true);
    try {
      const result = await hrmsClientPost<{ updated: number }>(
        "/me/notifications/read-all",
        {},
      );
      // Re-fetch authoritative records and unread count from the backend
      // rather than fabricating client-side read timestamps.
      await loadData(false);
      setFeedback({
        tone: "success",
        message:
          typeof result?.updated === "number"
            ? `${result.updated} ${result.updated === 1 ? "notification" : "notifications"} marked as read.`
            : "All notifications marked as read.",
      });
    } catch (err) {
      setFeedback({ tone: "error", message: extractMessage(err) });
    } finally {
      setMarkingAll(false);
    }
  }

  const loadedCounts = useMemo(() => {
    let unread = 0;
    let read = 0;
    for (const n of notifications) {
      if (n.readAt === null) unread += 1;
      else read += 1;
    }
    return { all: notifications.length, unread, read };
  }, [notifications]);

  const filteredNotifications = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = notifications.filter((n) => {
      const isUnread = n.readAt === null;
      if (readFilter === "UNREAD" && !isUnread) return false;
      if (readFilter === "READ" && isUnread) return false;
      if (q) {
        const haystack =
          `${n.title} ${n.message ?? ""} ${n.notificationType ?? ""} ${n.referenceType ?? ""}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      if (sortOrder === "OLDEST") {
        return a.createdAt.localeCompare(b.createdAt);
      }
      if (sortOrder === "UNREAD_FIRST") {
        const aUnread = a.readAt === null ? 0 : 1;
        const bUnread = b.readAt === null ? 0 : 1;
        if (aUnread !== bUnread) return aUnread - bUnread;
      }
      return b.createdAt.localeCompare(a.createdAt);
    });
  }, [notifications, readFilter, search, sortOrder]);

  function resetFilters() {
    setReadFilter("ALL");
    setSearch("");
    setSortOrder("NEWEST");
  }

  const hasFilters =
    readFilter !== "ALL" || Boolean(search.trim()) || sortOrder !== "NEWEST";

  if (loading) {
    return <LoadingState label="Loading notifications…" />;
  }

  if (loadError) {
    return (
      <ErrorState
        title="Unable to load notifications"
        message={loadError}
        onRetry={() => void loadData(true)}
      />
    );
  }

  return (
    <div className={styles.page}>
      <PageHeader
        eyebrow="Workspace"
        title="Notifications"
        badge={
          unreadCount > 0 ? (
            <StatusBadge
              value="UNREAD"
              label={`${unreadCount} unread`}
              tone="positive"
              showDot
            />
          ) : undefined
        }
        subtitle="System alerts and workflow updates linked to your account."
        actions={
          <>
            <ActionButton
              variant="secondary"
              size="sm"
              onClick={() => void loadData(false)}
              disabled={markingAll}
            >
              Refresh
            </ActionButton>
            {unreadCount > 0 ? (
              <ActionButton
                variant="primary"
                size="sm"
                onClick={() => void markAllRead()}
                disabled={markingAll}
              >
                {markingAll
                  ? "Marking all…"
                  : `Mark all as read (${unreadCount})`}
              </ActionButton>
            ) : null}
          </>
        }
      />

      {feedback ? (
        <FeedbackBanner
          tone={feedback.tone}
          message={feedback.message}
          onDismiss={() => setFeedback(null)}
        />
      ) : null}

      <div className={styles.filterRow}>
        <div
          className={styles.tabs}
          role="group"
          aria-label="Filter notifications by read status"
        >
          <button
            type="button"
            className={`${styles.tab} ${readFilter === "ALL" ? styles.tabActive : ""}`}
            aria-pressed={readFilter === "ALL"}
            onClick={() => setReadFilter("ALL")}
          >
            <span>All</span>
            <span className={styles.tabCount}>{loadedCounts.all}</span>
          </button>
          <button
            type="button"
            className={`${styles.tab} ${readFilter === "UNREAD" ? styles.tabActive : ""}`}
            aria-pressed={readFilter === "UNREAD"}
            onClick={() => setReadFilter("UNREAD")}
          >
            <span>Unread</span>
            <span className={styles.tabCount}>{loadedCounts.unread}</span>
          </button>
          <button
            type="button"
            className={`${styles.tab} ${readFilter === "READ" ? styles.tabActive : ""}`}
            aria-pressed={readFilter === "READ"}
            onClick={() => setReadFilter("READ")}
          >
            <span>Read</span>
            <span className={styles.tabCount}>{loadedCounts.read}</span>
          </button>
        </div>

        <span className={styles.feedMeta}>
          {totalElements > notifications.length
            ? `Showing ${notifications.length} of ${totalElements} total`
            : `${totalElements} total ${totalElements === 1 ? "notification" : "notifications"}`}
        </span>
      </div>

      <FilterToolbar
        resultCount={`${filteredNotifications.length} of ${notifications.length} loaded`}
        actions={
          hasFilters ? (
            <ActionButton variant="ghost" size="sm" onClick={resetFilters}>
              Reset
            </ActionButton>
          ) : null
        }
      >
        <SearchInput
          value={search}
          onChange={setSearch}
          placeholder="Search notification title, message, or type…"
          ariaLabel="Search notifications"
        />
        <FilterSelect
          value={sortOrder}
          onChange={(v) => setSortOrder(v as SortOrder)}
          ariaLabel="Sort notifications"
          options={SORT_OPTIONS}
        />
      </FilterToolbar>

      {notifications.length === 0 ? (
        <EmptyState
          title="No notifications"
          description="Workflow alerts and system updates will appear here when issued."
        />
      ) : filteredNotifications.length === 0 ? (
        <EmptyState
          compact
          title="No matching notifications"
          description="Try changing the read-status filter or search query."
          action={
            <ActionButton variant="secondary" size="sm" onClick={resetFilters}>
              Reset filters
            </ActionButton>
          }
        />
      ) : (
        <ul className={styles.feed} aria-label="Notifications list">
          {filteredNotifications.map((item) => {
            const isUnread = item.readAt === null;
            const busy = busyIds.has(item.id);
            return (
              <li
                key={item.id}
                className={`${styles.item} ${isUnread ? styles.itemUnread : ""}`}
              >
                <article className={styles.itemBody}>
                  <div className={styles.itemTop}>
                    <h2
                      className={`${styles.itemTitle} ${isUnread ? styles.itemTitleUnread : ""}`}
                    >
                      {item.title}
                    </h2>
                    <StatusBadge
                      value={isUnread ? "UNREAD" : "READ"}
                      label={isUnread ? "Unread" : "Read"}
                      tone={isUnread ? "info" : "neutral"}
                      showDot={isUnread}
                    />
                  </div>

                  {item.message ? (
                    <p className={styles.itemMessage}>{item.message}</p>
                  ) : null}

                  <div className={styles.itemMeta}>
                    <span>{formatDateTime(item.createdAt)}</span>
                    {item.readAt ? (
                      <span>Read {formatDateTime(item.readAt)}</span>
                    ) : null}
                    {item.notificationType ? (
                      <span className={styles.metaTag}>
                        {humanizeEnum(item.notificationType)}
                      </span>
                    ) : null}
                    {item.referenceType ? (
                      <span className={styles.metaTag}>
                        {humanizeEnum(item.referenceType)}
                        {item.referenceId
                          ? ` · ${shortId(item.referenceId)}`
                          : ""}
                      </span>
                    ) : null}
                  </div>
                </article>

                {isUnread ? (
                  <div className={styles.itemActions}>
                    <ActionButton
                      variant="secondary"
                      size="sm"
                      disabled={busy || markingAll}
                      onClick={() => void markRead(item.id)}
                    >
                      {busy ? "Updating…" : "Mark read"}
                    </ActionButton>
                  </div>
                ) : null}
              </li>
            );
          })}
        </ul>
      )}

      {totalElements > notifications.length ? (
        <p className={styles.note}>
          Displaying the first page returned by the API. Pagination parameters
          are not currently forwarded by the notifications BFF route.
        </p>
      ) : null}
    </div>
  );
}

function extractMessage(err: unknown): string {
  if (err instanceof Error && err.message) {
    return err.message;
  }
  return "An unexpected error occurred.";
}
