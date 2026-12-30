"use client";

import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import {
  ActionButton,
  DataTable,
  EmptyState,
  ErrorState,
  FeedbackBanner,
  FilterSelect,
  FilterToolbar,
  FormField,
  formFieldStyles,
  LoadingState,
  PageHeader,
  RecordDrawer,
  SearchInput,
  StatusBadge,
  Timeline,
  type DataTableColumn,
  type SortDirection,
  type TimelineEntry,
} from "@/components/hrms/ui";
import {
  hrmsClientGet,
  hrmsClientPost,
  HrmsClientError,
} from "@/lib/hrms-api-client";
import {
  formatDateOnly,
  formatDateTime,
  humanizeEnum,
  shortId,
} from "@/lib/hrms-format";
import type {
  PageResponse,
  SupportTicket,
  SupportTicketComment,
} from "@/types/hrms";
import styles from "./support.module.css";

const STATUS_FILTER_OPTIONS = [
  { value: "ALL", label: "All statuses" },
  { value: "OPEN", label: "Open" },
  { value: "IN_PROGRESS", label: "In progress" },
  { value: "RESOLVED", label: "Resolved" },
  { value: "CLOSED", label: "Closed" },
] as const;

const PRIORITY_OPTIONS = [
  { value: "LOW", label: "Low" },
  { value: "MEDIUM", label: "Medium" },
  { value: "HIGH", label: "High" },
  { value: "URGENT", label: "Urgent" },
] as const;

const PRIORITY_FILTER_OPTIONS = [
  { value: "ALL", label: "All priorities" },
  ...PRIORITY_OPTIONS,
];

const PRIORITY_RANK: Record<string, number> = {
  URGENT: 4,
  HIGH: 3,
  MEDIUM: 2,
  LOW: 1,
};

export default function SupportPage() {
  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{
    tone: "success" | "error";
    message: string;
  } | null>(null);

  // Filters & sorting
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [priorityFilter, setPriorityFilter] = useState("ALL");
  const [sortKey, setSortKey] = useState<string>("createdAt");
  const [sortDirection, setSortDirection] = useState<SortDirection>("desc");

  // Create ticket drawer
  const [createOpen, setCreateOpen] = useState(false);
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState<string | null>(null);
  const [subject, setSubject] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState("MEDIUM");
  const [categoryId, setCategoryId] = useState("");

  // Case detail drawer
  const [selectedTicketId, setSelectedTicketId] = useState<string | null>(null);
  const [comments, setComments] = useState<SupportTicketComment[]>([]);
  const [commentsState, setCommentsState] = useState<
    "idle" | "loading" | "ready" | "error"
  >("idle");
  const [commentsError, setCommentsError] = useState<string | null>(null);
  const [commentText, setCommentText] = useState("");
  const [replyBusy, setReplyBusy] = useState(false);
  const [replyFeedback, setReplyFeedback] = useState<{
    tone: "success" | "error";
    message: string;
  } | null>(null);

  const loadTickets = useCallback(async (showSpinner = false) => {
    if (showSpinner) setLoading(true);
    setLoadError(null);
    try {
      const data =
        await hrmsClientGet<PageResponse<SupportTicket>>("/me/support-tickets");
      setTickets(Array.isArray(data.content) ? data.content : []);
    } catch (err) {
      setLoadError(extractMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  const loadComments = useCallback(async (ticketId: string) => {
    setCommentsState("loading");
    setCommentsError(null);
    try {
      const data = await hrmsClientGet<SupportTicketComment[]>(
        `/me/support-tickets/${encodeURIComponent(ticketId)}/comments`,
      );
      setComments(Array.isArray(data) ? data : []);
      setCommentsState("ready");
    } catch (err) {
      setCommentsError(extractMessage(err));
      setCommentsState("error");
    }
  }, []);

  useEffect(() => {
    let active = true;
    async function init() {
      try {
        const data =
          await hrmsClientGet<PageResponse<SupportTicket>>(
            "/me/support-tickets",
          );
        if (!active) return;
        setTickets(Array.isArray(data.content) ? data.content : []);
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
  }, []);

  const selectedTicket = selectedTicketId
    ? tickets.find((t) => t.id === selectedTicketId) ?? null
    : null;

  function openTicket(ticket: SupportTicket) {
    setSelectedTicketId(ticket.id);
    setComments([]);
    setCommentText("");
    setReplyFeedback(null);
    void loadComments(ticket.id);
  }

  function closeTicketDrawer() {
    if (replyBusy) return;
    setSelectedTicketId(null);
    setComments([]);
    setCommentsState("idle");
    setCommentsError(null);
    setReplyFeedback(null);
    setCommentText("");
  }

  function openCreateDrawer() {
    setCreateError(null);
    setCreateOpen(true);
  }

  function closeCreateDrawer() {
    if (creating) return;
    setCreateOpen(false);
    setCreateError(null);
  }

  async function handleCreateTicket(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setCreateError(null);

    if (!subject.trim()) {
      setCreateError("Enter a subject for the support ticket.");
      return;
    }

    setCreating(true);
    try {
      const created = await hrmsClientPost<SupportTicket>(
        "/me/support-tickets",
        {
          subject: subject.trim(),
          description: description.trim() || undefined,
          priority: priority || undefined,
          categoryId: categoryId.trim() || undefined,
        },
      );
      setCreateOpen(false);
      setSubject("");
      setDescription("");
      setPriority("MEDIUM");
      setCategoryId("");
      setFeedback({
        tone: "success",
        message: created?.ticketNumber
          ? `Support ticket #${created.ticketNumber} created.`
          : "Support ticket created.",
      });
      await loadTickets(false);
    } catch (err) {
      if (err instanceof HrmsClientError && err.status === 400) {
        setCreateError(err.message || "Invalid ticket details.");
      } else {
        setCreateError(extractMessage(err));
      }
    } finally {
      setCreating(false);
    }
  }

  async function handleAddComment(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selectedTicket || !commentText.trim()) return;
    setReplyFeedback(null);
    setReplyBusy(true);
    try {
      await hrmsClientPost<SupportTicketComment>(
        `/me/support-tickets/${encodeURIComponent(selectedTicket.id)}/comments`,
        { comment: commentText.trim() },
      );
      setCommentText("");
      setReplyFeedback({ tone: "success", message: "Reply posted." });
      await loadComments(selectedTicket.id);
    } catch (err) {
      setReplyFeedback({ tone: "error", message: extractMessage(err) });
    } finally {
      setReplyBusy(false);
    }
  }

  const counts = useMemo(() => {
    let open = 0;
    let inProgress = 0;
    let resolved = 0;
    let closed = 0;
    for (const t of tickets) {
      const s = t.status.toUpperCase();
      if (s === "OPEN") open += 1;
      else if (s === "IN_PROGRESS") inProgress += 1;
      else if (s === "RESOLVED") resolved += 1;
      else if (s === "CLOSED") closed += 1;
    }
    return { total: tickets.length, open, inProgress, resolved, closed };
  }, [tickets]);

  const filteredTickets = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = tickets.filter((ticket) => {
      if (
        statusFilter !== "ALL" &&
        ticket.status.toUpperCase() !== statusFilter
      ) {
        return false;
      }
      if (
        priorityFilter !== "ALL" &&
        ticket.priority.toUpperCase() !== priorityFilter
      ) {
        return false;
      }
      if (q) {
        const haystack =
          `${ticket.ticketNumber} ${ticket.subject} ${ticket.description ?? ""}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      const dir = sortDirection === "asc" ? 1 : -1;
      switch (sortKey) {
        case "ticketNumber":
          return a.ticketNumber.localeCompare(b.ticketNumber) * dir;
        case "subject":
          return a.subject.localeCompare(b.subject) * dir;
        case "status":
          return a.status.localeCompare(b.status) * dir;
        case "priority":
          return (
            ((PRIORITY_RANK[a.priority.toUpperCase()] ?? 0) -
              (PRIORITY_RANK[b.priority.toUpperCase()] ?? 0)) *
            dir
          );
        case "resolvedAt":
          if (a.resolvedAt && b.resolvedAt) {
            return a.resolvedAt.localeCompare(b.resolvedAt) * dir;
          }
          if (a.resolvedAt) return -1;
          if (b.resolvedAt) return 1;
          return a.createdAt.localeCompare(b.createdAt);
        default:
          return a.createdAt.localeCompare(b.createdAt) * dir;
      }
    });
  }, [tickets, search, statusFilter, priorityFilter, sortKey, sortDirection]);

  const timelineEntries = useMemo<TimelineEntry[]>(() => {
    if (!selectedTicket) return [];
    const items: { sortAt: string; entry: TimelineEntry }[] = [
      {
        sortAt: selectedTicket.createdAt,
        entry: {
          id: `created-${selectedTicket.id}`,
          author: "Ticket created",
          timestamp: formatDateTime(selectedTicket.createdAt),
          badge: <StatusBadge value="OPEN" label="Opened" tone="info" />,
          content:
            selectedTicket.description ||
            `Case #${selectedTicket.ticketNumber} opened: ${selectedTicket.subject}`,
        },
      },
    ];

    for (const c of comments) {
      items.push({
        sortAt: c.createdAt,
        entry: {
          id: c.id,
          author: c.authorUserId
            ? `User ${shortId(c.authorUserId)}`
            : "Comment",
          timestamp: formatDateTime(c.createdAt),
          badge: c.isInternal ? (
            <StatusBadge value="INTERNAL" label="Internal" tone="warn" />
          ) : undefined,
          content: c.comment,
          muted: false,
        },
      });
    }

    if (selectedTicket.resolvedAt) {
      items.push({
        sortAt: selectedTicket.resolvedAt,
        entry: {
          id: `resolved-${selectedTicket.id}`,
          author: "Ticket resolved",
          timestamp: formatDateTime(selectedTicket.resolvedAt),
          badge: <StatusBadge value="RESOLVED" tone="positive" />,
          content: `Case #${selectedTicket.ticketNumber} marked resolved.`,
        },
      });
    }

    return items
      .sort((a, b) => a.sortAt.localeCompare(b.sortAt))
      .map((item) => item.entry);
  }, [selectedTicket, comments]);

  function handleSort(key: string) {
    if (sortKey === key) {
      setSortDirection((prev) => (prev === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(key);
      setSortDirection(
        key === "createdAt" || key === "priority" || key === "resolvedAt"
          ? "desc"
          : "asc",
      );
    }
  }

  function resetFilters() {
    setSearch("");
    setStatusFilter("ALL");
    setPriorityFilter("ALL");
  }

  const hasFilters =
    Boolean(search.trim()) ||
    statusFilter !== "ALL" ||
    priorityFilter !== "ALL";

  const columns: readonly DataTableColumn<SupportTicket>[] = [
    {
      key: "ticketNumber",
      header: "Ticket #",
      sortable: true,
      render: (ticket) => (
        <span className={styles.ticketNum}>#{ticket.ticketNumber}</span>
      ),
    },
    {
      key: "subject",
      header: "Subject",
      sortable: true,
      render: (ticket) => (
        <button
          type="button"
          className={styles.subjectButton}
          onClick={() => openTicket(ticket)}
        >
          <span className={styles.subjectText}>{ticket.subject}</span>
          {ticket.description ? (
            <span className={styles.subjectExcerpt}>{ticket.description}</span>
          ) : null}
        </button>
      ),
    },
    {
      key: "status",
      header: "Status",
      sortable: true,
      render: (ticket) => <StatusBadge value={ticket.status} showDot />,
    },
    {
      key: "priority",
      header: "Priority",
      sortable: true,
      render: (ticket) => <StatusBadge value={ticket.priority} />,
    },
    {
      key: "createdAt",
      header: "Created",
      sortable: true,
      render: (ticket) => (
        <span className={styles.dateText}>
          {formatDateOnly(ticket.createdAt)}
        </span>
      ),
    },
    {
      key: "resolvedAt",
      header: "Resolved",
      sortable: true,
      render: (ticket) => (
        <span className={styles.dateText}>
          {formatDateOnly(ticket.resolvedAt)}
        </span>
      ),
    },
    {
      key: "actions",
      header: "Action",
      align: "right",
      render: (ticket) => (
        <ActionButton
          variant="ghost"
          size="sm"
          onClick={() => openTicket(ticket)}
        >
          Open case
        </ActionButton>
      ),
    },
  ];

  if (loading) {
    return <LoadingState label="Loading support tickets…" />;
  }

  if (loadError) {
    return (
      <ErrorState
        title="Unable to load support tickets"
        message={loadError}
        onRetry={() => void loadTickets(true)}
      />
    );
  }

  return (
    <div className={styles.page}>
      <PageHeader
        eyebrow="Helpdesk"
        title="Support Tickets"
        subtitle="Raise new support requests, review case status, and track replies."
        actions={
          <>
            <ActionButton
              variant="secondary"
              size="sm"
              onClick={() => void loadTickets(false)}
            >
              Refresh
            </ActionButton>
            <ActionButton variant="primary" onClick={openCreateDrawer}>
              New ticket
            </ActionButton>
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

      {tickets.length > 0 ? (
        <div className={styles.summaryRow} aria-label="Ticket counts">
          <span className={styles.summaryChip}>
            Total <strong>{counts.total}</strong>
          </span>
          <span className={styles.summaryChip}>
            Open <strong>{counts.open}</strong>
          </span>
          <span className={styles.summaryChip}>
            In progress <strong>{counts.inProgress}</strong>
          </span>
          <span className={styles.summaryChip}>
            Resolved <strong>{counts.resolved}</strong>
          </span>
          <span className={styles.summaryChip}>
            Closed <strong>{counts.closed}</strong>
          </span>
        </div>
      ) : null}

      <FilterToolbar
        resultCount={`${filteredTickets.length} of ${tickets.length} ${tickets.length === 1 ? "ticket" : "tickets"}`}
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
          placeholder="Search ticket number, subject, or description…"
          ariaLabel="Search support tickets"
        />
        <FilterSelect
          value={statusFilter}
          onChange={setStatusFilter}
          ariaLabel="Filter tickets by status"
          options={STATUS_FILTER_OPTIONS}
        />
        <FilterSelect
          value={priorityFilter}
          onChange={setPriorityFilter}
          ariaLabel="Filter tickets by priority"
          options={PRIORITY_FILTER_OPTIONS}
        />
      </FilterToolbar>

      {tickets.length === 0 ? (
        <EmptyState
          title="No support tickets found"
          description="Use 'New ticket' to open a support request with HR or IT."
          action={
            <ActionButton
              variant="primary"
              size="sm"
              onClick={openCreateDrawer}
            >
              New ticket
            </ActionButton>
          }
        />
      ) : (
        <DataTable
          caption="Support tickets case list"
          columns={columns}
          rows={filteredTickets}
          rowKey={(row) => row.id}
          sortKey={sortKey}
          sortDirection={sortDirection}
          onSort={handleSort}
          selectedRowKey={selectedTicketId}
          emptyMessage="No tickets match the active filters."
        />
      )}

      {/* Case Detail Drawer */}
      <RecordDrawer
        open={selectedTicket !== null}
        onClose={closeTicketDrawer}
        eyebrow={
          selectedTicket ? `Support Case · #${selectedTicket.ticketNumber}` : undefined
        }
        title={selectedTicket?.subject ?? ""}
        badge={
          selectedTicket ? (
            <div className={styles.drawerBadges}>
              <StatusBadge value={selectedTicket.status} showDot />
              <StatusBadge value={selectedTicket.priority} />
            </div>
          ) : undefined
        }
        wide
      >
        {selectedTicket ? (
          <>
            <dl className={styles.detailGrid}>
              <div className={styles.detailItem}>
                <dt>Ticket number</dt>
                <dd>#{selectedTicket.ticketNumber}</dd>
              </div>
              <div className={styles.detailItem}>
                <dt>Status</dt>
                <dd>{humanizeEnum(selectedTicket.status)}</dd>
              </div>
              <div className={styles.detailItem}>
                <dt>Priority</dt>
                <dd>{humanizeEnum(selectedTicket.priority)}</dd>
              </div>
              <div className={styles.detailItem}>
                <dt>Created</dt>
                <dd>{formatDateTime(selectedTicket.createdAt)}</dd>
              </div>
              <div className={styles.detailItem}>
                <dt>Resolved</dt>
                <dd>
                  {selectedTicket.resolvedAt
                    ? formatDateTime(selectedTicket.resolvedAt)
                    : "—"}
                </dd>
              </div>
              <div className={styles.detailItem}>
                <dt>Assigned to</dt>
                <dd>
                  {selectedTicket.assignedToUserId
                    ? `User ${shortId(selectedTicket.assignedToUserId)}`
                    : "Unassigned"}
                </dd>
              </div>
              {selectedTicket.categoryId ? (
                <div className={styles.detailItem}>
                  <dt>Category ID</dt>
                  <dd>{selectedTicket.categoryId}</dd>
                </div>
              ) : null}
            </dl>

            <div className={styles.detailSection}>
              <h3 className={styles.detailSectionTitle}>Description</h3>
              <p className={styles.descriptionBox}>
                {selectedTicket.description || "No description provided."}
              </p>
            </div>

            <div className={styles.detailSection}>
              <h3 className={styles.detailSectionTitle}>
                Activity &amp; Conversation
                {commentsState === "ready" ? ` (${comments.length} ${comments.length === 1 ? "reply" : "replies"})` : ""}
              </h3>

              {commentsState === "loading" ? (
                <p className={styles.note}>Loading conversation history…</p>
              ) : commentsState === "error" ? (
                <div className={styles.commentErrorBox} role="alert">
                  <span>{commentsError || "Unable to load ticket comments."}</span>
                  <ActionButton
                    variant="danger"
                    size="sm"
                    onClick={() => void loadComments(selectedTicket.id)}
                  >
                    Retry
                  </ActionButton>
                </div>
              ) : (
                <Timeline entries={timelineEntries} />
              )}
            </div>

            <form className={styles.replyForm} onSubmit={handleAddComment}>
              {replyFeedback ? (
                <FeedbackBanner
                  tone={replyFeedback.tone}
                  message={replyFeedback.message}
                  onDismiss={() => setReplyFeedback(null)}
                />
              ) : null}
              <FormField id="ticket-reply" label="Add reply" required>
                <textarea
                  id="ticket-reply"
                  className={formFieldStyles.textarea}
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  placeholder="Write an update or reply for this ticket…"
                  rows={3}
                  disabled={replyBusy}
                  required
                />
              </FormField>
              <div className={styles.replyActions}>
                <ActionButton
                  variant="primary"
                  size="sm"
                  type="submit"
                  disabled={replyBusy || !commentText.trim()}
                >
                  {replyBusy ? "Posting…" : "Send reply"}
                </ActionButton>
              </div>
            </form>

            <p className={styles.note}>
              Support categories, assignee display names, and ticket
              status/closure actions are not exposed in self-service APIs.
            </p>
          </>
        ) : null}
      </RecordDrawer>

      {/* Create Ticket Drawer */}
      <RecordDrawer
        open={createOpen}
        onClose={closeCreateDrawer}
        eyebrow="New Case"
        title="Create Support Ticket"
        footer={
          <>
            <ActionButton
              variant="secondary"
              size="sm"
              onClick={closeCreateDrawer}
              disabled={creating}
            >
              Cancel
            </ActionButton>
            <ActionButton
              variant="primary"
              size="sm"
              type="submit"
              form="create-ticket-form"
              disabled={creating}
            >
              {creating ? "Creating…" : "Create ticket"}
            </ActionButton>
          </>
        }
      >
        {createError ? (
          <FeedbackBanner tone="error" message={createError} />
        ) : null}

        <form
          id="create-ticket-form"
          className={styles.drawerForm}
          onSubmit={handleCreateTicket}
        >
          <FormField id="ticket-subject" label="Subject" required>
            <input
              id="ticket-subject"
              type="text"
              className={formFieldStyles.control}
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="Brief summary of your issue or request"
              maxLength={255}
              required
              disabled={creating}
            />
          </FormField>

          <FormField id="ticket-priority" label="Priority">
            <select
              id="ticket-priority"
              className={`${formFieldStyles.control} ${styles.selectControl}`}
              value={priority}
              onChange={(e) => setPriority(e.target.value)}
              disabled={creating}
            >
              {PRIORITY_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </FormField>

          <FormField
            id="ticket-description"
            label="Description"
            hint={`Optional · ${description.length} / 1000 characters`}
          >
            <textarea
              id="ticket-description"
              className={formFieldStyles.textarea}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Include any helpful details or context"
              maxLength={1000}
              rows={4}
              disabled={creating}
            />
          </FormField>

          <details className={styles.optionalDetails}>
            <summary>Optional category identifier</summary>
            <FormField
              id="ticket-category-id"
              label="Category ID"
              hint="No category directory API is available yet. Leave blank if unknown."
            >
              <input
                id="ticket-category-id"
                type="text"
                className={formFieldStyles.control}
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                placeholder="Category UUID"
                maxLength={36}
                disabled={creating}
              />
            </FormField>
          </details>
        </form>
      </RecordDrawer>
    </div>
  );
}

function extractMessage(err: unknown): string {
  if (err instanceof Error && err.message) {
    return err.message;
  }
  return "An unexpected error occurred.";
}
