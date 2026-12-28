"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  hrmsClientGet,
  hrmsClientPost,
  HrmsClientError,
} from "@/lib/hrms-api-client";
import type { Task } from "@/types/hrms";
import styles from "./tasks.module.css";

export default function TasksPage() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [updating, setUpdating] = useState<Set<string>>(new Set());

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await hrmsClientGet<Task[]>("/me/tasks");
      setTasks(data);
    } catch (err) {
      if (err instanceof HrmsClientError) {
        setError(err.message ?? "Unable to load tasks.");
      } else if (err instanceof Error) {
        setError(err.message ?? "Unable to load tasks.");
      } else {
        setError("Unable to load tasks.");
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

  async function updateStatus(taskId: string, status: string) {
    setUpdating((prev) => new Set([...prev, taskId]));
    try {
      await hrmsClientPost<Task>(`/me/tasks/${encodeURIComponent(taskId)}/status`, {
        status,
      });
      setTasks((prev) =>
        prev.map((t) => (t.id === taskId ? { ...t, status } : t)),
      );
    } catch (err) {
      if (err instanceof HrmsClientError) {
        setError(err.message ?? "Unable to update task status.");
      } else if (err instanceof Error) {
        setError(err.message ?? "Unable to update task status.");
      } else {
        setError("Unable to update task status.");
      }
    } finally {
      setUpdating((prev) => {
        const next = new Set(prev);
        next.delete(taskId);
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

  const statusStyles: Record<string, string> = {
    TODO: styles.statusTodo ?? "",
    IN_PROGRESS: styles.statusInProgress ?? "",
    BLOCKED: styles.statusBlocked ?? "",
    IN_REVIEW: styles.statusInReview ?? "",
    DONE: styles.statusDone ?? "",
  };

  return (
    <div className={styles.tasksPage}>
      <div className={styles.header}>
        <h1>Tasks &amp; Projects</h1>
        <p>View your assigned tasks and update their status.</p>
      </div>

      {error && <div className={styles.errorInline} role="alert">{error}</div>}

      <section className={styles.tasksSection} aria-labelledby="tasks-heading">
        <h2 id="tasks-heading">Assigned Tasks</h2>
        {tasks.length === 0 ? (
          <p className={styles.empty}>No tasks assigned to you.</p>
        ) : (
          <table className={styles.tasksTable} aria-label="Assigned tasks">
            <thead>
              <tr>
                <th>Title</th>
                <th>Project</th>
                <th>Status</th>
                <th>Priority</th>
                <th>Due date</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {tasks.map((task) => (
                <tr key={task.id} className={styles.taskRow}>
                  <td className={styles.taskTitle}>
                    {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                    <Link href={`/hrms/tasks/${task.id}` as any}>{task.title}</Link>
                  </td>
                  <td>{task.projectId}</td>
                  <td>
                    <span className={`${styles.status ?? ""} ${
                      statusStyles[task.status] ?? ""
                    }`}>
                      {task.status}
                    </span>
                  </td>
                  <td>{task.priority}</td>
                  <td>{task.dueDate ? new Date(task.dueDate).toLocaleDateString() : "-"}</td>
                  <td>
                    <StatusSelector
                      taskId={task.id}
                      currentStatus={task.status}
                      updating={updating.has(task.id)}
                      onUpdate={updateStatus}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </div>
  );
}

function LoadingState() {
  return (
    <div className={styles.loadingState}>
      <p>Loading tasks...</p>
    </div>
  );
}

function ErrorState({ error, onRetry }: { error: string; onRetry: () => void }) {
  return (
    <div className={styles.errorState}>
      <h2>Unable to load tasks</h2>
      <p>{error}</p>
      <button type="button" onClick={onRetry}>Try again</button>
    </div>
  );
}

function StatusSelector({
  taskId,
  currentStatus,
  updating,
  onUpdate,
}: {
  taskId: string;
  currentStatus: string;
  updating: boolean;
  onUpdate: (taskId: string, status: string) => void;
}) {
  const STATUSES = ["TODO", "IN_PROGRESS", "BLOCKED", "IN_REVIEW", "DONE"];
  // Duplicated from backend MeTaskController.STATUSES. No backend endpoint
  // exposes valid task statuses, so the frontend must mirror them here.
  const [open, setOpen] = useState(false);

  return (
    <div className={styles.statusSelector} onClick={() => setOpen(!open)}>
      <button
        type="button"
        className={styles.statusButton}
        disabled={updating}
        aria-expanded={open}
      >
        {updating ? "Updating…" : currentStatus}
      </button>
      {open && (
        <div className={styles.statusDropdown}>
          {STATUSES.map((s) => (
            <button
              key={s}
              type="button"
              disabled={updating}
              className={styles.dropdownItem}
              onClick={() => {
                onUpdate(taskId, s);
                setOpen(false);
              }}
            >
              {s}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
