"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useHrmsWorkspace } from "@/components/hrms/HrmsWorkspaceContext";
import {
  DataTable,
  EmptyState,
  PageHeader,
  StatusBadge,
  type DataTableColumn,
} from "@/components/hrms/ui";
import { hrmsClientGet } from "@/lib/hrms-api-client";
import {
  formatDateOnly,
  formatDateTime,
  formatDurationMinutes,
  formatTime,
  getTodayIsoLocal,
} from "@/lib/hrms-format";
import type {
  AttendanceRecord,
  HrmsProfile,
  LeaveBalance,
  LeavePolicy,
  LeaveRequest,
  Notification,
  PageResponse,
  Task,
} from "@/types/hrms";
import styles from "./DashboardWorkspace.module.css";

interface SliceState<T> {
  status: "loading" | "ready" | "error";
  data: T;
  error: string | null;
}

export function DashboardWorkspace({ profile }: { profile: HrmsProfile }) {
  const { setUnreadCount } = useHrmsWorkspace();

  const [attendance, setAttendance] = useState<SliceState<AttendanceRecord[]>>({
    status: "loading",
    data: [],
    error: null,
  });
  const [leaveBalances, setLeaveBalances] = useState<
    SliceState<LeaveBalance[]>
  >({
    status: "loading",
    data: [],
    error: null,
  });
  const [leavePolicies, setLeavePolicies] = useState<LeavePolicy[]>([]);
  const [leaveRequests, setLeaveRequests] = useState<
    SliceState<LeaveRequest[]>
  >({
    status: "loading",
    data: [],
    error: null,
  });
  const [tasks, setTasks] = useState<SliceState<Task[]>>({
    status: "loading",
    data: [],
    error: null,
  });
  const [notifications, setNotifications] = useState<
    SliceState<Notification[]>
  >({
    status: "loading",
    data: [],
    error: null,
  });
  const [unread, setUnread] = useState<SliceState<number | null>>({
    status: "loading",
    data: null,
    error: null,
  });

  const loadAttendance = useCallback(async () => {
    try {
      const today = getTodayIsoLocal();
      const res = await hrmsClientGet<PageResponse<AttendanceRecord>>(
        `/me/attendance?from=${encodeURIComponent(today)}&to=${encodeURIComponent(today)}`,
      );
      setAttendance({ status: "ready", data: res.content ?? [], error: null });
    } catch {
      setAttendance({
        status: "error",
        data: [],
        error: "Unable to load attendance",
      });
    }
  }, []);

  const loadLeaveBalances = useCallback(async () => {
    try {
      const res = await hrmsClientGet<LeaveBalance[]>("/me/leave-balances");
      setLeaveBalances({
        status: "ready",
        data: Array.isArray(res) ? res : [],
        error: null,
      });
    } catch {
      setLeaveBalances({
        status: "error",
        data: [],
        error: "Unable to load balances",
      });
    }
  }, []);

  const loadLeaveRequests = useCallback(async () => {
    try {
      const [reqRes, polRes] = await Promise.all([
        hrmsClientGet<PageResponse<LeaveRequest>>("/me/leave-requests"),
        hrmsClientGet<PageResponse<LeavePolicy>>("/leave/leave-policies").catch(
          () => null,
        ),
      ]);
      if (polRes?.content) {
        setLeavePolicies(polRes.content);
      }
      setLeaveRequests({
        status: "ready",
        data: reqRes.content ?? [],
        error: null,
      });
    } catch {
      setLeaveRequests({
        status: "error",
        data: [],
        error: "Unable to load requests",
      });
    }
  }, []);

  const loadTasks = useCallback(async () => {
    try {
      const res = await hrmsClientGet<Task[]>("/me/tasks");
      setTasks({
        status: "ready",
        data: Array.isArray(res) ? res : [],
        error: null,
      });
    } catch {
      setTasks({
        status: "error",
        data: [],
        error: "Unable to load tasks",
      });
    }
  }, []);

  const loadNotifications = useCallback(async () => {
    try {
      const [feedRes, countRes] = await Promise.all([
        hrmsClientGet<PageResponse<Notification>>("/me/notifications"),
        hrmsClientGet<{ unread: number }>("/me/notifications/unread-count"),
      ]);
      const count =
        typeof countRes.unread === "number" ? Math.max(0, countRes.unread) : 0;
      setNotifications({
        status: "ready",
        data: feedRes.content ?? [],
        error: null,
      });
      setUnread({ status: "ready", data: count, error: null });
      setUnreadCount(count);
    } catch {
      setNotifications({
        status: "error",
        data: [],
        error: "Unable to load notifications",
      });
      setUnread({
        status: "error",
        data: null,
        error: "Unavailable",
      });
    }
  }, [setUnreadCount]);

  useEffect(() => {
    let active = true;

    async function loadAll() {
      const today = getTodayIsoLocal();

      const attPromise = hrmsClientGet<PageResponse<AttendanceRecord>>(
        `/me/attendance?from=${encodeURIComponent(today)}&to=${encodeURIComponent(today)}`,
      )
        .then((res) => {
          if (active) {
            setAttendance({
              status: "ready",
              data: res.content ?? [],
              error: null,
            });
          }
        })
        .catch(() => {
          if (active) {
            setAttendance({
              status: "error",
              data: [],
              error: "Unable to load attendance",
            });
          }
        });

      const balPromise = hrmsClientGet<LeaveBalance[]>("/me/leave-balances")
        .then((res) => {
          if (active) {
            setLeaveBalances({
              status: "ready",
              data: Array.isArray(res) ? res : [],
              error: null,
            });
          }
        })
        .catch(() => {
          if (active) {
            setLeaveBalances({
              status: "error",
              data: [],
              error: "Unable to load balances",
            });
          }
        });

      const reqPromise = Promise.all([
        hrmsClientGet<PageResponse<LeaveRequest>>("/me/leave-requests"),
        hrmsClientGet<PageResponse<LeavePolicy>>("/leave/leave-policies").catch(
          () => null,
        ),
      ])
        .then(([reqRes, polRes]) => {
          if (!active) return;
          if (polRes?.content) setLeavePolicies(polRes.content);
          setLeaveRequests({
            status: "ready",
            data: reqRes.content ?? [],
            error: null,
          });
        })
        .catch(() => {
          if (active) {
            setLeaveRequests({
              status: "error",
              data: [],
              error: "Unable to load requests",
            });
          }
        });

      const taskPromise = hrmsClientGet<Task[]>("/me/tasks")
        .then((res) => {
          if (active) {
            setTasks({
              status: "ready",
              data: Array.isArray(res) ? res : [],
              error: null,
            });
          }
        })
        .catch(() => {
          if (active) {
            setTasks({
              status: "error",
              data: [],
              error: "Unable to load tasks",
            });
          }
        });

      const notifPromise = Promise.all([
        hrmsClientGet<PageResponse<Notification>>("/me/notifications"),
        hrmsClientGet<{ unread: number }>("/me/notifications/unread-count"),
      ])
        .then(([feedRes, countRes]) => {
          if (!active) return;
          const count =
            typeof countRes.unread === "number"
              ? Math.max(0, countRes.unread)
              : 0;
          setNotifications({
            status: "ready",
            data: feedRes.content ?? [],
            error: null,
          });
          setUnread({ status: "ready", data: count, error: null });
          setUnreadCount(count);
        })
        .catch(() => {
          if (!active) return;
          setNotifications({
            status: "error",
            data: [],
            error: "Unable to load notifications",
          });
          setUnread({
            status: "error",
            data: null,
            error: "Unavailable",
          });
        });

      await Promise.all([
        attPromise,
        balPromise,
        reqPromise,
        taskPromise,
        notifPromise,
      ]);
    }

    void loadAll();
    return () => {
      active = false;
    };
  }, [setUnreadCount]);

  const roleLabel = profile.roles.length
    ? profile.roles.join(", ")
    : "No role assigned";

  const todayRecord = attendance.data[0] ?? null;

  const leaveSummary = (() => {
    const rows = leaveBalances.data;
    if (rows.length === 0) {
      return { kind: "empty" as const };
    }
    const years = Array.from(new Set(rows.map((item) => item.leaveYear))).sort(
      (a, b) => b - a,
    );
    const currentYear = new Date().getFullYear();
    const targetYear =
      years.length === 1
        ? years[0]!
        : years.includes(currentYear)
          ? currentYear
          : null;

    if (targetYear === null) {
      return {
        kind: "multi_year" as const,
        yearCount: years.length,
        yearsLabel: years.join(", "),
      };
    }

    const scoped = rows.filter((item) => item.leaveYear === targetYear);
    const total = scoped.reduce((sum, item) => {
      const parsed = Number.parseFloat(item.availableDays);
      return Number.isFinite(parsed) ? sum + parsed : sum;
    }, 0);

    return {
      kind: "single_year" as const,
      year: targetYear,
      total,
      policyCount: scoped.length,
    };
  })();

  const activeTasks = tasks.data.filter(
    (t) => t.status.toUpperCase() !== "DONE",
  );
  const recentActiveTasks = [...activeTasks]
    .sort((a, b) => {
      if (a.dueDate && b.dueDate) return a.dueDate.localeCompare(b.dueDate);
      if (a.dueDate) return -1;
      if (b.dueDate) return 1;
      return b.updatedAt.localeCompare(a.updatedAt);
    })
    .slice(0, 5);

  const policyMap = new Map(leavePolicies.map((p) => [p.id, p]));
  const recentLeaveRequests = leaveRequests.data.slice(0, 5);
  const recentNotifications = notifications.data.slice(0, 5);

  const taskColumns: readonly DataTableColumn<Task>[] = [
    {
      key: "title",
      header: "Task",
      render: (task) => <span className={styles.cellPrimary}>{task.title}</span>,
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
      render: (task) => formatDateOnly(task.dueDate),
    },
  ];

  const leaveColumns: readonly DataTableColumn<LeaveRequest>[] = [
    {
      key: "policy",
      header: "Leave type",
      render: (req) => {
        const policy = policyMap.get(req.leavePolicyId);
        return (
          <span className={styles.cellPrimary}>
            {policy?.name ?? "Leave Request"}
          </span>
        );
      },
    },
    {
      key: "period",
      header: "Period",
      render: (req) =>
        `${formatDateOnly(req.startDate)} – ${formatDateOnly(req.endDate)}`,
    },
    {
      key: "days",
      header: "Days",
      align: "right",
      render: (req) => req.requestedDays,
    },
    {
      key: "status",
      header: "Status",
      render: (req) => <StatusBadge value={req.status} showDot />,
    },
  ];

  return (
    <div className={styles.workspace}>
      <PageHeader
        eyebrow="My Workspace"
        title={
          profile.employeeCode
            ? `Workspace · ${profile.employeeCode}`
            : "Workspace Overview"
        }
        subtitle={`${profile.email} · ${roleLabel}`}
        actions={
          <>
            <Link
              href="/hrms/attendance"
              className={`${styles.actionLink} ${styles.actionLinkPrimary}`}
            >
              Attendance
            </Link>
            <Link href="/hrms/leave" className={styles.actionLink}>
              Request leave
            </Link>
            <Link href="/hrms/support" className={styles.actionLink}>
              Support ticket
            </Link>
          </>
        }
      />

      {/* Operational summary row */}
      <section className={styles.summaryGrid} aria-label="Workspace summary">
        <div className={styles.metricCard}>
          <div className={styles.metricHeader}>
            <span className={styles.metricLabel}>Today&apos;s Attendance</span>
            <Link href="/hrms/attendance" className={styles.metricLink}>
              Open
            </Link>
          </div>
          {attendance.status === "loading" ? (
            <p className={styles.metricSub}>Loading…</p>
          ) : attendance.status === "error" ? (
            <div className={styles.metricError}>
              <span>{attendance.error}</span>
              <button
                type="button"
                className={styles.retryInline}
                onClick={() => void loadAttendance()}
              >
                Retry
              </button>
            </div>
          ) : todayRecord ? (
            <>
              <div className={styles.metricValueRow}>
                <StatusBadge value={todayRecord.status} showDot />
                <span className={styles.metricUnit}>
                  {todayRecord.workMode}
                </span>
              </div>
              <p className={styles.metricSub}>
                In: {formatTime(todayRecord.checkInAt)}
                {todayRecord.checkOutAt
                  ? ` · Out: ${formatTime(todayRecord.checkOutAt)}`
                  : ""}
                {todayRecord.totalWorkMinutes !== null
                  ? ` · ${formatDurationMinutes(todayRecord.totalWorkMinutes)}`
                  : ""}
              </p>
            </>
          ) : (
            <>
              <div className={styles.metricValue}>Not checked in</div>
              <p className={styles.metricSub}>
                No attendance record for today.
              </p>
            </>
          )}
        </div>

        <div className={styles.metricCard}>
          <div className={styles.metricHeader}>
            <span className={styles.metricLabel}>Available Leave</span>
            <Link href="/hrms/leave" className={styles.metricLink}>
              Open
            </Link>
          </div>
          {leaveBalances.status === "loading" ? (
            <p className={styles.metricSub}>Loading…</p>
          ) : leaveBalances.status === "error" ? (
            <div className={styles.metricError}>
              <span>{leaveBalances.error}</span>
              <button
                type="button"
                className={styles.retryInline}
                onClick={() => void loadLeaveBalances()}
              >
                Retry
              </button>
            </div>
          ) : leaveSummary.kind === "single_year" ? (
            <>
              <div className={styles.metricValueRow}>
                <span className={styles.metricValue}>
                  {Number.isInteger(leaveSummary.total)
                    ? leaveSummary.total
                    : leaveSummary.total.toFixed(1)}
                </span>
                <span className={styles.metricUnit}>days</span>
              </div>
              <p className={styles.metricSub}>
                {leaveSummary.year} · {leaveSummary.policyCount}{" "}
                {leaveSummary.policyCount === 1 ? "policy" : "policies"}
              </p>
            </>
          ) : leaveSummary.kind === "multi_year" ? (
            <>
              <div className={styles.metricValue}>Multiple years</div>
              <p className={styles.metricSub}>
                View {leaveSummary.yearsLabel} balances in Leave Management.
              </p>
            </>
          ) : (
            <>
              <div className={styles.metricValue}>—</div>
              <p className={styles.metricSub}>No leave balance records.</p>
            </>
          )}
        </div>

        <div className={styles.metricCard}>
          <div className={styles.metricHeader}>
            <span className={styles.metricLabel}>Active Tasks</span>
            <Link href="/hrms/tasks" className={styles.metricLink}>
              Open
            </Link>
          </div>
          {tasks.status === "loading" ? (
            <p className={styles.metricSub}>Loading…</p>
          ) : tasks.status === "error" ? (
            <div className={styles.metricError}>
              <span>{tasks.error}</span>
              <button
                type="button"
                className={styles.retryInline}
                onClick={() => void loadTasks()}
              >
                Retry
              </button>
            </div>
          ) : (
            <>
              <div className={styles.metricValueRow}>
                <span className={styles.metricValue}>{activeTasks.length}</span>
                <span className={styles.metricUnit}>open</span>
              </div>
              <p className={styles.metricSub}>
                {tasks.data.length} total assigned
              </p>
            </>
          )}
        </div>

        <div className={styles.metricCard}>
          <div className={styles.metricHeader}>
            <span className={styles.metricLabel}>Unread Notifications</span>
            <Link href="/hrms/notifications" className={styles.metricLink}>
              Open
            </Link>
          </div>
          {unread.status === "loading" ? (
            <p className={styles.metricSub}>Loading…</p>
          ) : unread.status === "error" ? (
            <div className={styles.metricError}>
              <span>{unread.error}</span>
              <button
                type="button"
                className={styles.retryInline}
                onClick={() => void loadNotifications()}
              >
                Retry
              </button>
            </div>
          ) : (
            <>
              <div className={styles.metricValueRow}>
                <span className={styles.metricValue}>{unread.data ?? 0}</span>
                <span className={styles.metricUnit}>unread</span>
              </div>
              <p className={styles.metricSub}>
                {notifications.data.length} recent items loaded
              </p>
            </>
          )}
        </div>
      </section>

      {/* Main 2-column enterprise workspace */}
      <div className={styles.mainGrid}>
        <div className={styles.primaryColumn}>
          <section className={styles.panel} aria-labelledby="ws-tasks-heading">
            <div className={styles.panelHeader}>
              <h2 id="ws-tasks-heading" className={styles.panelTitle}>
                My Active Tasks
              </h2>
              <Link href="/hrms/tasks" className={styles.metricLink}>
                View all →
              </Link>
            </div>
            <div className={styles.panelBodyFlush}>
              {tasks.status === "loading" ? (
                <div className={styles.panelBody}>
                  <p className={styles.metricSub}>Loading assigned tasks…</p>
                </div>
              ) : tasks.status === "error" ? (
                <div className={styles.panelBody}>
                  <div className={styles.metricError}>
                    <span>{tasks.error}</span>
                    <button
                      type="button"
                      className={styles.retryInline}
                      onClick={() => void loadTasks()}
                    >
                      Retry
                    </button>
                  </div>
                </div>
              ) : recentActiveTasks.length === 0 ? (
                <div className={styles.panelBody}>
                  <EmptyState
                    compact
                    title="No active tasks"
                    description="You have no open tasks assigned right now."
                  />
                </div>
              ) : (
                <DataTable
                  caption="Active tasks preview"
                  columns={taskColumns}
                  rows={recentActiveTasks}
                  rowKey={(row) => row.id}
                  compact
                />
              )}
            </div>
          </section>

          <section className={styles.panel} aria-labelledby="ws-leave-heading">
            <div className={styles.panelHeader}>
              <h2 id="ws-leave-heading" className={styles.panelTitle}>
                Recent Leave Requests
              </h2>
              <Link href="/hrms/leave" className={styles.metricLink}>
                Manage leave →
              </Link>
            </div>
            <div className={styles.panelBodyFlush}>
              {leaveRequests.status === "loading" ? (
                <div className={styles.panelBody}>
                  <p className={styles.metricSub}>Loading leave requests…</p>
                </div>
              ) : leaveRequests.status === "error" ? (
                <div className={styles.panelBody}>
                  <div className={styles.metricError}>
                    <span>{leaveRequests.error}</span>
                    <button
                      type="button"
                      className={styles.retryInline}
                      onClick={() => void loadLeaveRequests()}
                    >
                      Retry
                    </button>
                  </div>
                </div>
              ) : recentLeaveRequests.length === 0 ? (
                <div className={styles.panelBody}>
                  <EmptyState
                    compact
                    title="No leave requests"
                    description="Submitted leave requests will appear here."
                  />
                </div>
              ) : (
                <DataTable
                  caption="Recent leave requests"
                  columns={leaveColumns}
                  rows={recentLeaveRequests}
                  rowKey={(row) => row.id}
                  compact
                />
              )}
            </div>
          </section>
        </div>

        <div className={styles.railColumn}>
          <section className={styles.panel} aria-labelledby="ws-notif-heading">
            <div className={styles.panelHeader}>
              <h2 id="ws-notif-heading" className={styles.panelTitle}>
                Recent Notifications
              </h2>
              <Link href="/hrms/notifications" className={styles.metricLink}>
                View feed →
              </Link>
            </div>
            {notifications.status === "loading" ? (
              <div className={styles.panelBody}>
                <p className={styles.metricSub}>Loading notifications…</p>
              </div>
            ) : notifications.status === "error" ? (
              <div className={styles.panelBody}>
                <div className={styles.metricError}>
                  <span>{notifications.error}</span>
                  <button
                    type="button"
                    className={styles.retryInline}
                    onClick={() => void loadNotifications()}
                  >
                    Retry
                  </button>
                </div>
              </div>
            ) : recentNotifications.length === 0 ? (
              <div className={styles.panelBody}>
                <EmptyState
                  compact
                  title="No notifications"
                  description="System and workflow updates will appear here."
                />
              </div>
            ) : (
              <ul className={styles.notifList}>
                {recentNotifications.map((item) => {
                  const isUnread = item.readAt === null;
                  return (
                    <li key={item.id} className={styles.notifItem}>
                      <span
                        className={`${styles.notifDot} ${isUnread ? styles.notifDotUnread : ""}`}
                        aria-hidden="true"
                      />
                      <div className={styles.notifContent}>
                        <span
                          className={`${styles.notifTitle} ${isUnread ? styles.notifTitleUnread : ""}`}
                        >
                          {item.title}
                        </span>
                        {item.message ? (
                          <p className={styles.notifMessage}>{item.message}</p>
                        ) : null}
                        <span className={styles.notifTime}>
                          {formatDateTime(item.createdAt)}
                        </span>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>

          <section
            className={styles.panel}
            aria-labelledby="ws-account-heading"
          >
            <div className={styles.panelHeader}>
              <h2 id="ws-account-heading" className={styles.panelTitle}>
                Account Summary
              </h2>
            </div>
            <div className={styles.panelBody}>
              <dl className={styles.accountList}>
                <div className={styles.accountRow}>
                  <dt>Email</dt>
                  <dd>{profile.email}</dd>
                </div>
                <div className={styles.accountRow}>
                  <dt>Employee code</dt>
                  <dd>{profile.employeeCode ?? "Not linked"}</dd>
                </div>
                <div className={styles.accountRow}>
                  <dt>Assigned roles</dt>
                  <dd>{roleLabel}</dd>
                </div>
                <div className={styles.accountRow}>
                  <dt>Employee record</dt>
                  <dd>{profile.employeeId ? "Linked" : "Not linked"}</dd>
                </div>
                <div className={styles.accountRow}>
                  <dt>Department</dt>
                  <dd>{profile.departmentId ?? "Not assigned"}</dd>
                </div>
              </dl>

              <details className={styles.techDetails}>
                <summary>System identifiers</summary>
                <dl className={`${styles.accountList} ${styles.techList}`}>
                  <div className={styles.accountRow}>
                    <dt>User ID</dt>
                    <dd>{profile.userId}</dd>
                  </div>
                  <div className={styles.accountRow}>
                    <dt>Permissions</dt>
                    <dd>{profile.permissions.length}</dd>
                  </div>
                </dl>
              </details>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
