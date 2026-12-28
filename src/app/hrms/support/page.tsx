"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import {
  hrmsClientGet,
  hrmsClientPost,
  HrmsClientError,
} from "@/lib/hrms-api-client";
import type { SupportTicket, SupportTicketComment } from "@/types/hrms";
import styles from "./support.module.css";

export default function SupportPage() {
  const [view, setView] = useState<"list" | "detail">("list");
  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [selectedTicket, setSelectedTicket] = useState<SupportTicket | null>(null);
  const [comments, setComments] = useState<SupportTicketComment[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Create ticket form state
  const [categoryId, setCategoryId] = useState("");
  const [subject, setSubject] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState("MEDIUM");

  // Add comment form state
  const [commentText, setCommentText] = useState("");

  const loadTickets = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await hrmsClientGet<{ content: SupportTicket[] }>("/me/support-tickets");
      setTickets(data.content ?? []);
    } catch (err) {
      if (err instanceof HrmsClientError) {
        setError(err.message ?? "Unable to load tickets.");
      } else if (err instanceof Error) {
        setError(err.message ?? "Unable to load tickets.");
      } else {
        setError("Unable to load tickets.");
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      void loadTickets();
    }, 0);
    return () => clearTimeout(timer);
  }, [loadTickets]);

  async function createTicket(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await hrmsClientPost<SupportTicket>("/me/support-tickets", {
        categoryId: categoryId || undefined,
        subject,
        description: description || undefined,
        priority: priority || undefined,
      });
      setCategoryId("");
      setSubject("");
      setDescription("");
      setPriority("MEDIUM");
      await loadTickets();
      setView("list");
    } catch (err) {
      if (err instanceof HrmsClientError) {
        setError(err.status === 400
          ? (err.message ?? "Invalid ticket details.")
          : err.message ?? "Unable to create ticket.");
      } else if (err instanceof Error) {
        setError(err.message ?? "Unable to create ticket.");
      } else {
        setError("Unable to create ticket.");
      }
    } finally {
      setSubmitting(false);
    }
  }

  async function openTicket(ticket: SupportTicket) {
    setSelectedTicket(ticket);
    setLoading(true);
    setError(null);
    try {
      const data = await hrmsClientGet<SupportTicketComment[]>(
        `/me/support-tickets/${ticket.id}/comments`,
      );
      setComments(data);
      setView("detail");
    } catch (err) {
      if (err instanceof Error) {
        setError(err.message ?? "Unable to load ticket details.");
      } else {
        setError("Unable to load ticket details.");
      }
    } finally {
      setLoading(false);
    }
  }

  async function addComment() {
    if (!commentText || !selectedTicket) return;
    setSubmitting(true);
    try {
      await hrmsClientPost<SupportTicketComment>(
        `/me/support-tickets/${selectedTicket.id}/comments`,
        { comment: commentText },
      );
      setCommentText("");
      const updated = await hrmsClientGet<SupportTicketComment[]>(
        `/me/support-tickets/${selectedTicket.id}/comments`,
      );
      setComments(updated);
    } catch (err) {
      if (err instanceof Error) {
        setError(err.message ?? "Unable to add comment.");
      } else {
        setError("Unable to add comment.");
      }
    } finally {
      setSubmitting(false);
    }
  }

  function handleCommentSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    addComment();
  }

  function goBack() {
    setView("list");
    setSelectedTicket(null);
    setComments([]);
    setError(null);
  }

  if (loading && view === "list") {
    return <LoadingState />;
  }

  if (error && view === "list") {
    return <ErrorState error={error} onRetry={loadTickets} />;
  }

  if (view === "detail" && selectedTicket) {
    return (
      <div className={styles.supportPage}>
        <div className={styles.detailHeader}>
          <button
            type="button"
            onClick={goBack}
            className={styles.backButton}
          >
            ← Back to tickets
          </button>
          <div className={styles.detailContent}>
            <h1>{selectedTicket.subject}</h1>
            <div className={styles.detailMeta}>
              <span className={styles.badge}>#{selectedTicket.ticketNumber}</span>
              <span className={`${styles.badge} ${statusBadgeClass(selectedTicket.status)}`}>
                {selectedTicket.status}
              </span>
              <span className={styles.badge}>{selectedTicket.priority}</span>
            </div>
            <p className={styles.detailDescription}>
              {selectedTicket.description || "No description provided."}
            </p>
            <div className={styles.detailFooter}>
              <span>Created: {new Date(selectedTicket.createdAt).toLocaleDateString()}</span>
              {selectedTicket.resolvedAt && (
                <span>Resolved: {new Date(selectedTicket.resolvedAt).toLocaleDateString()}</span>
              )}
            </div>
          </div>
        </div>

        <section className={styles.commentsSection}>
          <h2>Comments ({comments.length})</h2>
          {comments.length === 0 ? (
            <p className={styles.empty}>No comments yet.</p>
          ) : (
            <div className={styles.commentsList}>
              {comments.map((c) => (
                <div key={c.id} className={styles.commentItem}>
                  <p className={styles.commentText}>{c.comment}</p>
                  <span className={styles.commentMeta}>
                    {new Date(c.createdAt).toLocaleString()}
                  </span>
                </div>
              ))}
            </div>
          )}

          <form className={styles.commentForm} onSubmit={handleCommentSubmit}>
            <textarea
              className={styles.commentInput}
              placeholder="Write a reply..."
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              disabled={submitting}
              rows={4}
              required
            />
            <button
              type="submit"
              disabled={submitting || !commentText}
              className={styles.submitButton}
            >
              {submitting ? "Sending…" : "Send reply"}
            </button>
          </form>
        </section>
      </div>
    );
  }

  return (
    <div className={styles.supportPage}>
      <div className={styles.header}>
        <h1>Support Tickets</h1>
        <p>Create and track your support tickets.</p>
      </div>

      {error && <div className={styles.errorInline} role="alert">{error}</div>}

      <section className={styles.ticketListSection} aria-label="Support tickets">
        <div className={styles.listHeader}>
          <h2>My Tickets</h2>
          <button
            type="button"
            onClick={() => setView("list")}
            className={styles.newTicketButton}
            disabled={submitting}
          >
            + New ticket
          </button>
        </div>

        {tickets.length === 0 ? (
          <p className={styles.empty}>No support tickets found.</p>
        ) : (
          <div className={styles.ticketsGrid}>
            {tickets.map((ticket) => (
              <div
                key={ticket.id}
                className={styles.ticketCard}
                onClick={() => openTicket(ticket)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    openTicket(ticket);
                  }
                }}
              >
                <div className={styles.ticketHeader}>
                  <h3>{ticket.subject}</h3>
                  <span className={`${styles.badge} ${statusBadgeClass(ticket.status)}`}>
                    {ticket.status}
                  </span>
                </div>
                <p className={styles.ticketNumber}>#{ticket.ticketNumber}</p>
                <p className={styles.ticketDescription}>
                  {ticket.description || "No description provided."}
                </p>
                <div className={styles.ticketMeta}>
                  <span>{ticket.priority}</span>
                  <span>{new Date(ticket.createdAt).toLocaleDateString()}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className={styles.createTicketSection}>
        <h2>Create New Ticket</h2>
        <form className={styles.createForm} onSubmit={createTicket}>
          <div className={styles.formGrid}>
            <div className={styles.formField}>
              <label htmlFor="categoryId">Category</label>
              <select
                id="categoryId"
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                disabled={submitting}
              >
                <option value="">Select category</option>
                <option value="general">General</option>
                <option value="technical">Technical</option>
                <option value="billing">Billing</option>
                <option value="access">Access & Permissions</option>
              </select>
            </div>
            <div className={styles.formField}>
              <label htmlFor="subject">Subject</label>
              <input
                id="subject"
                type="text"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                disabled={submitting}
                required
                maxLength={255}
              />
            </div>
            <div className={`${styles.formField} ${styles.fullWidth}`}>
              <label htmlFor="description">Description</label>
              <textarea
                id="description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                disabled={submitting}
                required
                maxLength={1000}
                rows={4}
              />
            </div>
            <div className={styles.formField}>
              <label htmlFor="priority">Priority</label>
              <select
                id="priority"
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
                disabled={submitting}
              >
                <option value="LOW">Low</option>
                <option value="MEDIUM">Medium</option>
                <option value="HIGH">High</option>
                <option value="URGENT">Urgent</option>
              </select>
            </div>
          </div>
          <button type="submit" disabled={submitting} className={styles.submitButton}>
            {submitting ? "Creating…" : "Create ticket"}
          </button>
        </form>
      </section>
    </div>
  );
}

function statusBadgeClass(status: string): string {
  switch (status.toUpperCase()) {
    case "OPEN": return "statusOpen";
    case "IN_PROGRESS": return "statusInProgress";
    case "RESOLVED": return "statusResolved";
    case "CLOSED": return "statusClosed";
    default: return "";
  }
}

function LoadingState() {
  return (
    <div className={styles.loadingState}>
      <p>Loading tickets...</p>
    </div>
  );
}

function ErrorState({ error, onRetry }: { error: string; onRetry: () => void }) {
  return (
    <div className={styles.errorState}>
      <h2>Unable to load tickets</h2>
      <p>{error}</p>
      <button type="button" onClick={onRetry}>Try again</button>
    </div>
  );
}
