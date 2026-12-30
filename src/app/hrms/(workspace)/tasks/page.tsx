"use client";

import { Suspense, useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ActionButton,
  DataTable,
  EmptyState,
  ErrorState,
  FeedbackBanner,
  FilterSelect,
  FilterToolbar,
  LoadingState,
  PageHeader,
  RecordDrawer,
  SearchInput,
  StatusBadge,
  type DataTableColumn,
  type SortDirection,
} from "@/components/hrms/ui";
import { hrmsClientGet, hrmsClientPost } from "@/lib/hrms-api-client";
import {
  formatDateOnly,
  formatDateTime,
  getTodayIsoLocal,
  humanizeEnum,
  shortId,
} from "@/lib/hrms-format";
import type { Project, Task } from "@/types/hrms";
import styles from "./tasks.module.css";

// Mirrored from backend MeTaskController.STATUSES; no metadata endpoint exists.
const TASK_STATUSES = [
  "TODO",
  "IN_PROGRESS",
  "BLOCKED",
  "IN_REVIEW",
  "DONE",
] as const;

const STATUS_FILTER_OPTIONS = [
  { value: "ALL", label: "All statuses" },
  ...TASK_STATUSES.map((s) => ({ value: s, label: humanizeEnum(s) })),
];

const PRIORITY_FILTER_OPTIONS = [
  { value: "ALL", label: "All priorities" },
  { value: "LOW", label: "Low" },
  { value: "MEDIUM", label: "Medium" },
  { value: "HIGH", label: "High" },
  { value: "URGENT", label: "Urgent" },
] as const;

const PRIORITY_RANK: Record<string, number> = {
  URGENT: 4,
  CRITICAL: 4,
  HIGH: 3,
  MEDIUM: 2,
  LOW: 1,
};

function TasksWorklistInner() {
  const searchParams = useSearchParams();
  const urlProjectParam = searchParams.get("project") ?? "ALL";

  const [tasks, setTasks] = useState<Task[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{
    tone: "success" | "error";
    message: string;
  } | null>(null);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [priorityFilter, setPriorityFilter] = useState("ALL");
  const [prevUrlProjectParam, setPrevUrlProjectParam] =
    useState(urlProjectParam);
  const [projectFilter, setProjectFilter] = useState(urlProjectParam);
  if (urlProjectParam !== prevUrlProjectParam) {
    setPrevUrlProjectParam(urlProjectParam);
    setProjectFilter(urlProjectParam);
  }
  const [sortKey, setSortKey] = useState<string>("dueDate");
  const [sortDirection, setSortDirection] = useState<SortDirection>("asc");

  const [updatingIds, setUpdatingIds] = useState<Set<string>>(new Set());
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
  const [drawerError, setDrawerError] = useState<string | null>(null);

  const todayIso = getTodayIsoLocal();

  const reloadData = useCallback(async (showSpinner = false) => {
    if (showSpinner) setLoading(true);
    setLoadError(null);
    try {
      const [tasksRes, projectsRes] = await Promise.all([
        hrmsClientGet<Task[]>("/me/tasks"),
        hrmsClientGet<Project[]>("/me/projects").catch(() => null),
      ]);
      setTasks(Array.isArray(tasksRes) ? tasksRes : []);
      if (projectsRes && Array.isArray(projectsRes)) {
        setProjects(projectsRes);
      }
    } catch (err) {
      setLoadError(extractMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    async function init() {
      try {
        const [tasksRes, projectsRes] = await Promise.all([
          hrmsClientGet<Task[]>("/me/tasks"),
          hrmsClientGet<Project[]>("/me/projects").catch(() => null),
        ]);
        if (!active) return;
        setTasks(Array.isArray(tasksRes) ? tasksRes : []);
        if (projectsRes && Array.isArray(projectsRes)) {
          setProjects(projectsRes);
        }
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

  const projectById = useMemo(
    () => new Map(projects.map((p) => [p.id, p])),
    [projects],
  );

  const projectFilterOptions = useMemo(
    () => [
      { value: "ALL", label: "All projects" },
      ...projects.map((p) => ({ value: p.id, label: `${p.code} · ${p.name}` })),
    ],
    [projects],
  );

  const counts = useMemo(() => {
    let open = 0;
    let inProgress = 0;
    let blocked = 0;
    let overdue = 0;
    for (const t of tasks) {
      const s = t.status.toUpperCase();
      if (s !== "DONE") {
        open += 1;
        if (t.dueDate && t.dueDate < todayIso) overdue += 1;
      }
      if (s === "IN_PROGRESS") inProgress += 1;
      if (s === "BLOCKED") blocked += 1;
    }
    return { total: tasks.length, open, inProgress, blocked, overdue };
  }, [tasks, todayIso]);

  const filteredTasks = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = tasks.filter((task) => {
      if (statusFilter !== "ALL" && task.status.toUpperCase() !== statusFilter) {
        return false;
      }
      if (
        priorityFilter !== "ALL" &&
        task.priority.toUpperCase() !== priorityFilter
      ) {
        return false;
      }
      if (projectFilter !== "ALL" && task.projectId !== projectFilter) {
        return false;
      }
      if (q) {
        const proj = projectById.get(task.projectId);
        const haystack =
          `${task.title} ${task.description ?? ""} ${proj?.name ?? ""} ${proj?.code ?? ""}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      const dir = sortDirection === "asc" ? 1 : -1;
      switch (sortKey) {
        case "title":
          return a.title.localeCompare(b.title) * dir;
        case "status":
          return a.status.localeCompare(b.status) * dir;
        case "priority":
          return (
            ((PRIORITY_RANK[a.priority.toUpperCase()] ?? 0) -
              (PRIORITY_RANK[b.priority.toUpperCase()] ?? 0)) *
            dir
          );
        case "updatedAt":
          return a.updatedAt.localeCompare(b.updatedAt) * dir;
        default: {
          if (a.dueDate && b.dueDate) {
            return a.dueDate.localeCompare(b.dueDate) * dir;
          }
          if (a.dueDate) return -1;
          if (b.dueDate) return 1;
          return a.title.localeCompare(b.title);
        }
      }
    });
  }, [
    tasks,
    search,
    statusFilter,
    priorityFilter,
    projectFilter,
    sortKey,
    sortDirection,
    projectById,
  ]);

  const selectedTask = selectedTaskId
    ? tasks.find((t) => t.id === selectedTaskId) ?? null
    : null;

  async function updateStatus(task: Task, nextStatus: string) {
    if (nextStatus === task.status) return;
    setFeedback(null);
    setDrawerError(null);
    setUpdatingIds((prev) => new Set([...prev, task.id]));
    try {
      const updated = await hrmsClientPost<Task>(
        `/me/tasks/${encodeURIComponent(task.id)}/status`,
        { status: nextStatus },
      );
      setTasks((prev) =>
        prev.map((t) =>
          t.id === task.id
            ? {
                ...t,
                ...updated,
                status: updated?.status ?? nextStatus,
              }
            : t,
        ),
      );
      setFeedback({
        tone: "success",
        message: `Task "${task.title}" updated to ${humanizeEnum(updated?.status ?? nextStatus)}.`,
      });
    } catch (err) {
      const msg = extractMessage(err);
      if (selectedTaskId === task.id) {
        setDrawerError(msg);
      } else {
        setFeedback({ tone: "error", message: msg });
      }
    } finally {
      setUpdatingIds((prev) => {
        const next = new Set(prev);
        next.delete(task.id);
        return next;
      });
    }
  }

  function handleSort(key: string) {
    if (sortKey === key) {
      setSortDirection((prev) => (prev === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(key);
      setSortDirection(key === "priority" || key === "updatedAt" ? "desc" : "asc");
    }
  }

  function resetFilters() {
    setSearch("");
    setStatusFilter("ALL");
    setPriorityFilter("ALL");
    setProjectFilter("ALL");
  }

  const hasFilters =
    Boolean(search.trim()) ||
    statusFilter !== "ALL" ||
    priorityFilter !== "ALL" ||
    projectFilter !== "ALL";

  const columns: readonly DataTableColumn<Task>[] = [
    {
      key: "title",
      header: "Task",
      sortable: true,
      render: (task) => (
        <button
          type="button"
          className={styles.taskTitleButton}
          onClick={() => {
            setDrawerError(null);
            setSelectedTaskId(task.id);
          }}
        >
          <span className={styles.taskTitleText}>{task.title}</span>
          {task.description ? (
            <span className={styles.taskExcerpt}>{task.description}</span>
          ) : null}
        </button>
      ),
    },
    {
      key: "project",
      header: "Project",
      render: (task) => {
        const proj = projectById.get(task.projectId);
        if (proj) {
          return (
            <div>
              <span className={styles.projectPrimary}>{proj.name}</span>
              <span className={styles.projectCode}>{proj.code}</span>
            </div>
          );
        }
        return (
          <span className={styles.projectPrimary} title={task.projectId}>
            {shortId(task.projectId)}
          </span>
        );
      },
    },
    {
      key: "status",
      header: "Status",
      sortable: true,
      render: (task) => <StatusBadge value={task.status} showDot />,
    },
    {
      key: "priority",
      header: "Priority",
      sortable: true,
      render: (task) => <StatusBadge value={task.priority} />,
    },
    {
      key: "dueDate",
      header: "Due date",
      align: "right",
      sortable: true,
      render: (task) => {
        const isOverdue =
          Boolean(task.dueDate) &&
          task.dueDate! < todayIso &&
          task.status.toUpperCase() !== "DONE";
        return (
          <span className={styles.dueCell}>
            <span className={isOverdue ? styles.dueOverdue : undefined}>
              {formatDateOnly(task.dueDate)}
            </span>
            {isOverdue ? (
              <span className={styles.overdueLabel}>Overdue</span>
            ) : null}
          </span>
        );
      },
    },
    {
      key: "action",
      header: "Update status",
      align: "right",
      render: (task) => {
        const busy = updatingIds.has(task.id);
        return (
          <select
            className={styles.statusSelect}
            value={task.status}
            disabled={busy}
            aria-label={`Update status for ${task.title}`}
            onChange={(e) => void updateStatus(task, e.target.value)}
          >
            {TASK_STATUSES.map((s) => (
              <option key={s} value={s}>
                {busy && s === task.status ? "Updating…" : humanizeEnum(s)}
              </option>
            ))}
          </select>
        );
      },
    },
  ];

  if (loading) {
    return <LoadingState label="Loading assigned tasks…" />;
  }

  if (loadError) {
    return (
      <ErrorState
        title="Unable to load tasks"
        message={loadError}
        onRetry={() => void reloadData(true)}
      />
    );
  }

  const selectedProject = selectedTask
    ? projectById.get(selectedTask.projectId) ?? null
    : null;

  return (
    <div className={styles.page}>
      <PageHeader
        eyebrow="Work & Delivery"
        title="Tasks"
        subtitle="Manage assigned tasks, filter by project or priority, inspect task details, and update status."
        actions={
          <ActionButton
            variant="secondary"
            size="sm"
            onClick={() => void reloadData(false)}
          >
            Refresh
          </ActionButton>
        }
      />

      {feedback ? (
        <FeedbackBanner
          tone={feedback.tone}
          message={feedback.message}
          onDismiss={() => setFeedback(null)}
        />
      ) : null}

      {tasks.length > 0 ? (
        <div className={styles.summaryRow} aria-label="Task counts">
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
            Blocked <strong>{counts.blocked}</strong>
          </span>
          <span className={styles.summaryChip}>
            Overdue <strong>{counts.overdue}</strong>
          </span>
        </div>
      ) : null}

      <FilterToolbar
        resultCount={`${filteredTasks.length} of ${tasks.length} ${tasks.length === 1 ? "task" : "tasks"}`}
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
          placeholder="Search task title, description, or project…"
          ariaLabel="Search tasks"
        />
        <FilterSelect
          value={statusFilter}
          onChange={setStatusFilter}
          ariaLabel="Filter tasks by status"
          options={STATUS_FILTER_OPTIONS}
        />
        <FilterSelect
          value={priorityFilter}
          onChange={setPriorityFilter}
          ariaLabel="Filter tasks by priority"
          options={PRIORITY_FILTER_OPTIONS}
        />
        {projects.length > 0 ? (
          <FilterSelect
            value={projectFilter}
            onChange={setProjectFilter}
            ariaLabel="Filter tasks by project"
            options={projectFilterOptions}
          />
        ) : null}
      </FilterToolbar>

      {tasks.length === 0 ? (
        <EmptyState
          title="No tasks assigned"
          description="Assigned project tasks will appear in your worklist here."
        />
      ) : (
        <DataTable
          caption="Assigned tasks worklist"
          columns={columns}
          rows={filteredTasks}
          rowKey={(row) => row.id}
          sortKey={sortKey}
          sortDirection={sortDirection}
          onSort={handleSort}
          selectedRowKey={selectedTaskId}
          emptyMessage="No tasks match the active filters."
        />
      )}

      {/* Contextual Task Detail Drawer */}
      <RecordDrawer
        open={selectedTask !== null}
        onClose={() => {
          setSelectedTaskId(null);
          setDrawerError(null);
        }}
        eyebrow="Task Record"
        title={selectedTask?.title ?? ""}
        badge={
          selectedTask ? (
            <div className={styles.drawerBadges}>
              <StatusBadge value={selectedTask.status} showDot />
              <StatusBadge value={selectedTask.priority} />
            </div>
          ) : undefined
        }
      >
        {selectedTask ? (
          <>
            {drawerError ? (
              <FeedbackBanner
                tone="error"
                message={drawerError}
                onDismiss={() => setDrawerError(null)}
              />
            ) : null}

            <div className={styles.detailSection}>
              <h3 className={styles.detailSectionTitle}>Workflow Status</h3>
              <div className={styles.drawerStatusRow}>
                <select
                  className={styles.statusSelect}
                  value={selectedTask.status}
                  disabled={updatingIds.has(selectedTask.id)}
                  aria-label="Change task status"
                  onChange={(e) =>
                    void updateStatus(selectedTask, e.target.value)
                  }
                >
                  {TASK_STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {humanizeEnum(s)}
                    </option>
                  ))}
                </select>
                {updatingIds.has(selectedTask.id) ? (
                  <span className={styles.note}>Saving status…</span>
                ) : null}
              </div>
            </div>

            <dl className={styles.detailGrid}>
              <div className={styles.detailItem}>
                <dt>Project</dt>
                <dd>
                  {selectedProject ? (
                    <>
                      {selectedProject.name} ({selectedProject.code})
                    </>
                  ) : (
                    shortId(selectedTask.projectId)
                  )}
                </dd>
              </div>
              <div className={styles.detailItem}>
                <dt>Priority</dt>
                <dd>{humanizeEnum(selectedTask.priority)}</dd>
              </div>
              <div className={styles.detailItem}>
                <dt>Start date</dt>
                <dd>{formatDateOnly(selectedTask.startDate)}</dd>
              </div>
              <div className={styles.detailItem}>
                <dt>Due date</dt>
                <dd>{formatDateOnly(selectedTask.dueDate)}</dd>
              </div>
              <div className={styles.detailItem}>
                <dt>Created</dt>
                <dd>{formatDateTime(selectedTask.createdAt)}</dd>
              </div>
              <div className={styles.detailItem}>
                <dt>Last updated</dt>
                <dd>{formatDateTime(selectedTask.updatedAt)}</dd>
              </div>
              {selectedTask.milestoneId ? (
                <div className={styles.detailItem}>
                  <dt>Milestone ID</dt>
                  <dd>{selectedTask.milestoneId}</dd>
                </div>
              ) : null}
              {selectedTask.createdBy ? (
                <div className={styles.detailItem}>
                  <dt>Created by ID</dt>
                  <dd>{shortId(selectedTask.createdBy)}</dd>
                </div>
              ) : null}
            </dl>

            <div className={styles.detailSection}>
              <h3 className={styles.detailSectionTitle}>Description</h3>
              <p className={styles.descriptionBox}>
                {selectedTask.description || "No description provided."}
              </p>
            </div>

            {selectedProject ? (
              <Link href="/hrms/projects" className={styles.projectLink}>
                View in Projects directory →
              </Link>
            ) : null}

            <p className={styles.note}>
              Task comments, activity history, and assignee/creator display
              names are not currently exposed by the backend API.
            </p>
          </>
        ) : null}
      </RecordDrawer>
    </div>
  );
}

export default function TasksPage() {
  return (
    <Suspense fallback={<LoadingState label="Loading assigned tasks…" />}>
      <TasksWorklistInner />
    </Suspense>
  );
}

function extractMessage(err: unknown): string {
  if (err instanceof Error && err.message) {
    return err.message;
  }
  return "An unexpected error occurred.";
}
