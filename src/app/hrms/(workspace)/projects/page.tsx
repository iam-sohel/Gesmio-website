"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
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
import { hrmsClientGet } from "@/lib/hrms-api-client";
import {
  formatDateOnly,
  formatDateTime,
  humanizeEnum,
} from "@/lib/hrms-format";
import type { Project, Task } from "@/types/hrms";
import styles from "./projects.module.css";

const PROJECT_STATUS_OPTIONS = [
  { value: "ALL", label: "All statuses" },
  { value: "PLANNED", label: "Planned" },
  { value: "ACTIVE", label: "Active" },
  { value: "ON_HOLD", label: "On hold" },
  { value: "COMPLETED", label: "Completed" },
  { value: "CANCELLED", label: "Cancelled" },
] as const;

export default function ProjectsPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [projectsLoading, setProjectsLoading] = useState(true);
  const [projectsError, setProjectsError] = useState<string | null>(null);
  const [tasksState, setTasksState] = useState<"loading" | "ready" | "error">(
    "loading",
  );
  const [tasksError, setTasksError] = useState<string | null>(null);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [sortKey, setSortKey] = useState<string>("name");
  const [sortDirection, setSortDirection] = useState<SortDirection>("asc");
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(
    null,
  );

  const loadProjects = useCallback(async (showSpinner = false) => {
    if (showSpinner) setProjectsLoading(true);
    setProjectsError(null);
    try {
      const data = await hrmsClientGet<Project[]>("/me/projects");
      setProjects(Array.isArray(data) ? data : []);
    } catch (err) {
      setProjectsError(extractMessage(err));
    } finally {
      setProjectsLoading(false);
    }
  }, []);

  const loadTasks = useCallback(async () => {
    setTasksState("loading");
    setTasksError(null);
    try {
      const data = await hrmsClientGet<Task[]>("/me/tasks");
      setTasks(Array.isArray(data) ? data : []);
      setTasksState("ready");
    } catch (err) {
      setTasksError(extractMessage(err));
      setTasksState("error");
    }
  }, []);

  useEffect(() => {
    let active = true;

    async function init() {
      const projectsPromise = hrmsClientGet<Project[]>("/me/projects")
        .then((data) => {
          if (!active) return;
          setProjects(Array.isArray(data) ? data : []);
          setProjectsError(null);
        })
        .catch((err) => {
          if (!active) return;
          setProjectsError(extractMessage(err));
        })
        .finally(() => {
          if (active) setProjectsLoading(false);
        });

      const tasksPromise = hrmsClientGet<Task[]>("/me/tasks")
        .then((data) => {
          if (!active) return;
          setTasks(Array.isArray(data) ? data : []);
          setTasksState("ready");
          setTasksError(null);
        })
        .catch((err) => {
          if (!active) return;
          setTasksError(extractMessage(err));
          setTasksState("error");
        });

      await Promise.all([projectsPromise, tasksPromise]);
    }

    void init();
    return () => {
      active = false;
    };
  }, []);

  const tasksByProject = useMemo(() => {
    const map = new Map<string, Task[]>();
    for (const task of tasks) {
      const existing = map.get(task.projectId);
      if (existing) {
        existing.push(task);
      } else {
        map.set(task.projectId, [task]);
      }
    }
    return map;
  }, [tasks]);

  const counts = useMemo(() => {
    let activeCount = 0;
    let plannedCount = 0;
    let onHoldCount = 0;
    let completedCount = 0;
    for (const p of projects) {
      const s = p.status.toUpperCase();
      if (s === "ACTIVE") activeCount += 1;
      else if (s === "PLANNED") plannedCount += 1;
      else if (s === "ON_HOLD") onHoldCount += 1;
      else if (s === "COMPLETED") completedCount += 1;
    }
    return {
      total: projects.length,
      active: activeCount,
      planned: plannedCount,
      onHold: onHoldCount,
      completed: completedCount,
    };
  }, [projects]);

  const filteredProjects = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = projects.filter((p) => {
      if (statusFilter !== "ALL" && p.status.toUpperCase() !== statusFilter) {
        return false;
      }
      if (q) {
        const haystack = `${p.code} ${p.name} ${p.description ?? ""}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      const dir = sortDirection === "asc" ? 1 : -1;
      switch (sortKey) {
        case "code":
          return a.code.localeCompare(b.code) * dir;
        case "status":
          return a.status.localeCompare(b.status) * dir;
        case "startDate":
          if (a.startDate && b.startDate) {
            return a.startDate.localeCompare(b.startDate) * dir;
          }
          if (a.startDate) return -1;
          if (b.startDate) return 1;
          return a.name.localeCompare(b.name);
        case "endDate":
          if (a.endDate && b.endDate) {
            return a.endDate.localeCompare(b.endDate) * dir;
          }
          if (a.endDate) return -1;
          if (b.endDate) return 1;
          return a.name.localeCompare(b.name);
        case "tasks": {
          const countA = tasksByProject.get(a.id)?.length ?? 0;
          const countB = tasksByProject.get(b.id)?.length ?? 0;
          return (countA - countB) * dir;
        }
        default:
          return a.name.localeCompare(b.name) * dir;
      }
    });
  }, [projects, search, statusFilter, sortKey, sortDirection, tasksByProject]);

  const selectedProject = selectedProjectId
    ? projects.find((p) => p.id === selectedProjectId) ?? null
    : null;

  const selectedProjectTasks = selectedProject
    ? tasksByProject.get(selectedProject.id) ?? []
    : [];

  function handleSort(key: string) {
    if (sortKey === key) {
      setSortDirection((prev) => (prev === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(key);
      setSortDirection(key === "tasks" ? "desc" : "asc");
    }
  }

  function resetFilters() {
    setSearch("");
    setStatusFilter("ALL");
  }

  const hasFilters = Boolean(search.trim()) || statusFilter !== "ALL";

  const columns: readonly DataTableColumn<Project>[] = [
    {
      key: "name",
      header: "Project",
      sortable: true,
      render: (project) => (
        <button
          type="button"
          className={styles.projectTitleButton}
          onClick={() => setSelectedProjectId(project.id)}
        >
          <span className={styles.projectName}>{project.name}</span>
          <span className={styles.projectCode}>{project.code}</span>
          {project.description ? (
            <span className={styles.projectExcerpt}>{project.description}</span>
          ) : null}
        </button>
      ),
    },
    {
      key: "status",
      header: "Status",
      sortable: true,
      render: (project) => <StatusBadge value={project.status} showDot />,
    },
    {
      key: "startDate",
      header: "Start date",
      sortable: true,
      render: (project) => (
        <span className={styles.dateText}>
          {formatDateOnly(project.startDate)}
        </span>
      ),
    },
    {
      key: "endDate",
      header: "End date",
      sortable: true,
      render: (project) => (
        <span className={styles.dateText}>
          {formatDateOnly(project.endDate)}
        </span>
      ),
    },
    {
      key: "tasks",
      header: "My tasks",
      align: "right",
      sortable: tasksState === "ready",
      render: (project) => {
        if (tasksState !== "ready") return "—";
        const related = tasksByProject.get(project.id) ?? [];
        const openCount = related.filter(
          (t) => t.status.toUpperCase() !== "DONE",
        ).length;
        return (
          <span className={styles.taskCountWrap}>
            <span>{related.length}</span>
            {openCount > 0 ? (
              <span className={styles.taskCountOpen}>{openCount} open</span>
            ) : null}
          </span>
        );
      },
    },
    {
      key: "actions",
      header: "Actions",
      align: "right",
      render: (project) => (
        <span className={styles.rowActions}>
          <ActionButton
            variant="ghost"
            size="sm"
            onClick={() => setSelectedProjectId(project.id)}
          >
            Details
          </ActionButton>
          <Link
            href={{ pathname: "/hrms/tasks", query: { project: project.id } }}
            className={styles.tasksLink}
          >
            Tasks →
          </Link>
        </span>
      ),
    },
  ];

  const relatedTaskColumns: readonly DataTableColumn<Task>[] = [
    {
      key: "title",
      header: "Task",
      render: (task) => (
        <span className={styles.projectName}>{task.title}</span>
      ),
    },
    {
      key: "status",
      header: "Status",
      render: (task) => <StatusBadge value={task.status} showDot />,
    },
    {
      key: "priority",
      header: "Priority",
      render: (task) => <StatusBadge value={task.priority} />,
    },
    {
      key: "dueDate",
      header: "Due",
      align: "right",
      render: (task) => (
        <span className={styles.dateText}>{formatDateOnly(task.dueDate)}</span>
      ),
    },
  ];

  if (projectsLoading) {
    return <LoadingState label="Loading projects…" />;
  }

  if (projectsError) {
    return (
      <ErrorState
        title="Unable to load projects"
        message={projectsError}
        onRetry={() => void loadProjects(true)}
      />
    );
  }

  const hasSystemIds = Boolean(
    selectedProject &&
      (selectedProject.ownerEmployeeId ||
        selectedProject.productId ||
        selectedProject.createdBy),
  );

  return (
    <div className={styles.page}>
      <PageHeader
        eyebrow="Work & Delivery"
        title="Projects"
        subtitle="Browse assigned projects, review timelines and status, and open related tasks."
        actions={
          <ActionButton
            variant="secondary"
            size="sm"
            onClick={() => {
              void loadProjects(false);
              void loadTasks();
            }}
          >
            Refresh
          </ActionButton>
        }
      />

      {tasksState === "error" ? (
        <FeedbackBanner
          tone="warning"
          title="Related task counts unavailable"
          message={
            tasksError ||
            "Projects loaded, but assigned tasks could not be retrieved right now."
          }
        />
      ) : null}

      {projects.length > 0 ? (
        <div className={styles.summaryRow} aria-label="Project counts">
          <span className={styles.summaryChip}>
            Total <strong>{counts.total}</strong>
          </span>
          <span className={styles.summaryChip}>
            Active <strong>{counts.active}</strong>
          </span>
          <span className={styles.summaryChip}>
            Planned <strong>{counts.planned}</strong>
          </span>
          <span className={styles.summaryChip}>
            On hold <strong>{counts.onHold}</strong>
          </span>
          <span className={styles.summaryChip}>
            Completed <strong>{counts.completed}</strong>
          </span>
        </div>
      ) : null}

      <FilterToolbar
        resultCount={`${filteredProjects.length} of ${projects.length} ${projects.length === 1 ? "project" : "projects"}`}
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
          placeholder="Search project code, name, or description…"
          ariaLabel="Search projects"
        />
        <FilterSelect
          value={statusFilter}
          onChange={setStatusFilter}
          ariaLabel="Filter projects by status"
          options={PROJECT_STATUS_OPTIONS}
        />
      </FilterToolbar>

      {projects.length === 0 ? (
        <EmptyState
          title="No projects assigned"
          description="Projects linked to your account will appear here."
        />
      ) : (
        <DataTable
          caption="Projects directory"
          columns={columns}
          rows={filteredProjects}
          rowKey={(row) => row.id}
          sortKey={sortKey}
          sortDirection={sortDirection}
          onSort={handleSort}
          selectedRowKey={selectedProjectId}
          emptyMessage="No projects match the active filters."
        />
      )}

      {/* Project Detail Drawer */}
      <RecordDrawer
        open={selectedProject !== null}
        onClose={() => setSelectedProjectId(null)}
        eyebrow={
          selectedProject
            ? `Project Record · ${selectedProject.code}`
            : undefined
        }
        title={selectedProject?.name ?? ""}
        badge={
          selectedProject ? (
            <StatusBadge value={selectedProject.status} showDot />
          ) : undefined
        }
        wide
      >
        {selectedProject ? (
          <>
            <dl className={styles.detailGrid}>
              <div className={styles.detailItem}>
                <dt>Project code</dt>
                <dd>{selectedProject.code}</dd>
              </div>
              <div className={styles.detailItem}>
                <dt>Status</dt>
                <dd>{humanizeEnum(selectedProject.status)}</dd>
              </div>
              <div className={styles.detailItem}>
                <dt>Start date</dt>
                <dd>{formatDateOnly(selectedProject.startDate)}</dd>
              </div>
              <div className={styles.detailItem}>
                <dt>End date</dt>
                <dd>{formatDateOnly(selectedProject.endDate)}</dd>
              </div>
              <div className={styles.detailItem}>
                <dt>Created</dt>
                <dd>{formatDateTime(selectedProject.createdAt)}</dd>
              </div>
              <div className={styles.detailItem}>
                <dt>Last updated</dt>
                <dd>{formatDateTime(selectedProject.updatedAt)}</dd>
              </div>
            </dl>

            <div className={styles.detailSection}>
              <h3 className={styles.detailSectionTitle}>Description</h3>
              <p className={styles.descriptionBox}>
                {selectedProject.description || "No description provided."}
              </p>
            </div>

            <div className={styles.detailSection}>
              <div className={styles.detailSectionHeader}>
                <h3 className={styles.detailSectionTitle}>
                  My Related Tasks
                  {tasksState === "ready"
                    ? ` (${selectedProjectTasks.length})`
                    : ""}
                </h3>
                <Link
                  href={{
                    pathname: "/hrms/tasks",
                    query: { project: selectedProject.id },
                  }}
                  className={styles.tasksLink}
                >
                  Open in Tasks →
                </Link>
              </div>

              {tasksState === "loading" ? (
                <p className={styles.note}>Loading related tasks…</p>
              ) : tasksState === "error" ? (
                <div className={styles.taskErrorInline} role="alert">
                  <span>{tasksError || "Unable to load related tasks."}</span>
                  <ActionButton
                    variant="danger"
                    size="sm"
                    onClick={() => void loadTasks()}
                  >
                    Retry
                  </ActionButton>
                </div>
              ) : selectedProjectTasks.length === 0 ? (
                <EmptyState
                  compact
                  title="No assigned tasks in this project"
                  description="Tasks assigned to you under this project will appear here."
                />
              ) : (
                <DataTable
                  caption="Related project tasks"
                  columns={relatedTaskColumns}
                  rows={selectedProjectTasks}
                  rowKey={(row) => row.id}
                  compact
                />
              )}
            </div>

            {hasSystemIds ? (
              <details className={styles.techDetails}>
                <summary>System identifiers</summary>
                <dl className={`${styles.detailGrid} ${styles.techGrid}`}>
                  {selectedProject.ownerEmployeeId ? (
                    <div className={styles.detailItem}>
                      <dt>Owner employee ID</dt>
                      <dd>{selectedProject.ownerEmployeeId}</dd>
                    </div>
                  ) : null}
                  {selectedProject.productId ? (
                    <div className={styles.detailItem}>
                      <dt>Product ID</dt>
                      <dd>{selectedProject.productId}</dd>
                    </div>
                  ) : null}
                  {selectedProject.createdBy ? (
                    <div className={styles.detailItem}>
                      <dt>Created by ID</dt>
                      <dd>{selectedProject.createdBy}</dd>
                    </div>
                  ) : null}
                </dl>
              </details>
            ) : null}

            <p className={styles.note}>
              Project team membership, milestones, and owner/creator display
              names are not currently exposed by the backend API.
            </p>
          </>
        ) : null}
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
