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
  StatusBadge,
  type DataTableColumn,
  type SortDirection,
} from "@/components/hrms/ui";
import {
  hrmsClientGet,
  hrmsClientPost,
  HrmsClientError,
} from "@/lib/hrms-api-client";
import {
  formatDateOnly,
  formatDateTime,
  formatDurationMinutes,
  formatTime,
  getDateDaysAgoIsoLocal,
  getTodayIsoLocal,
} from "@/lib/hrms-format";
import type {
  AttendanceAdjustment,
  AttendanceRecord,
  PageResponse,
} from "@/types/hrms";
import styles from "./attendance.module.css";

const STATUS_FILTER_OPTIONS = [
  { value: "ALL", label: "All statuses" },
  { value: "PRESENT", label: "Present" },
  { value: "LATE", label: "Late" },
  { value: "HALF_DAY", label: "Half day" },
  { value: "ABSENT", label: "Absent" },
] as const;

export default function AttendancePage() {
  const [records, setRecords] = useState<AttendanceRecord[]>([]);
  const [todayRecord, setTodayRecord] = useState<AttendanceRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [busyAction, setBusyAction] = useState<
    "check-in" | "check-out" | "adjustment" | null
  >(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{
    tone: "success" | "error";
    message: string;
  } | null>(null);

  // Server query filters
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [appliedRange, setAppliedRange] = useState<{ from: string; to: string }>(
    { from: "", to: "" },
  );

  // Client filter & sort
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [sortKey, setSortKey] = useState<string>("attendanceDate");
  const [sortDirection, setSortDirection] = useState<SortDirection>("desc");

  // Adjustment drawer state
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState<AttendanceRecord | null>(
    null,
  );
  const [adjustmentRecordId, setAdjustmentRecordId] = useState("");
  const [adjustmentReason, setAdjustmentReason] = useState("");
  const [newCheckInAt, setNewCheckInAt] = useState("");
  const [newCheckOutAt, setNewCheckOutAt] = useState("");
  const [adjustmentError, setAdjustmentError] = useState<string | null>(null);

  const todayIso = getTodayIsoLocal();

  const fetchAttendance = useCallback(
    async (from: string, to: string, showSpinner = true) => {
      if (showSpinner) setLoading(true);
      setLoadError(null);
      try {
        const qs = buildDateQuery(from, to);
        const todayQs = buildDateQuery(todayIso, todayIso);
        const [historyRes, todayRes] = await Promise.all([
          hrmsClientGet<PageResponse<AttendanceRecord>>(`/me/attendance${qs}`),
          from || to
            ? hrmsClientGet<PageResponse<AttendanceRecord>>(
                `/me/attendance${todayQs}`,
              )
            : Promise.resolve(null),
        ]);
        const list = historyRes.content ?? [];
        setRecords(list);
        if (todayRes) {
          setTodayRecord(todayRes.content?.[0] ?? null);
        } else {
          setTodayRecord(
            list.find((rec) => rec.attendanceDate === todayIso) ?? null,
          );
        }
      } catch (err) {
        setLoadError(extractMessage(err));
      } finally {
        setLoading(false);
      }
    },
    [todayIso],
  );

  useEffect(() => {
    let active = true;
    async function init() {
      try {
        const qs = buildDateQuery(appliedRange.from, appliedRange.to);
        const todayQs = buildDateQuery(todayIso, todayIso);
        const [historyRes, todayRes] = await Promise.all([
          hrmsClientGet<PageResponse<AttendanceRecord>>(`/me/attendance${qs}`),
          appliedRange.from || appliedRange.to
            ? hrmsClientGet<PageResponse<AttendanceRecord>>(
                `/me/attendance${todayQs}`,
              )
            : Promise.resolve(null),
        ]);
        if (!active) return;
        const list = historyRes.content ?? [];
        setRecords(list);
        if (todayRes) {
          setTodayRecord(todayRes.content?.[0] ?? null);
        } else {
          setTodayRecord(
            list.find((rec) => rec.attendanceDate === todayIso) ?? null,
          );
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
  }, [appliedRange.from, appliedRange.to, todayIso]);

  async function handleCheckIn() {
    setFeedback(null);
    setBusyAction("check-in");
    try {
      await hrmsClientPost<AttendanceRecord>("/me/attendance/check-in", {});
      setFeedback({ tone: "success", message: "Checked in successfully." });
      await fetchAttendance(appliedRange.from, appliedRange.to, false);
    } catch (err) {
      setFeedback({ tone: "error", message: extractMessage(err) });
    } finally {
      setBusyAction(null);
    }
  }

  async function handleCheckOut() {
    setFeedback(null);
    setBusyAction("check-out");
    try {
      await hrmsClientPost<AttendanceRecord>("/me/attendance/check-out", {});
      setFeedback({ tone: "success", message: "Checked out successfully." });
      await fetchAttendance(appliedRange.from, appliedRange.to, false);
    } catch (err) {
      setFeedback({ tone: "error", message: extractMessage(err) });
    } finally {
      setBusyAction(null);
    }
  }

  function applyDateFilter() {
    if (fromDate && toDate && fromDate > toDate) {
      setFeedback({
        tone: "error",
        message: "Start date cannot be later than end date.",
      });
      return;
    }
    setFeedback(null);
    setLoading(true);
    setAppliedRange({ from: fromDate, to: toDate });
  }

  function applyLast30Days() {
    const start = getDateDaysAgoIsoLocal(30);
    const end = getTodayIsoLocal();
    setFromDate(start);
    setToDate(end);
    setFeedback(null);
    setLoading(true);
    setAppliedRange({ from: start, to: end });
  }

  function clearDateFilter() {
    setFromDate("");
    setToDate("");
    setStatusFilter("ALL");
    setFeedback(null);
    if (appliedRange.from || appliedRange.to) {
      setLoading(true);
      setAppliedRange({ from: "", to: "" });
    }
  }

  function openAdjustmentDrawer(record: AttendanceRecord | null) {
    setSelectedRecord(record);
    setAdjustmentRecordId(record?.id ?? "");
    setAdjustmentReason("");
    setNewCheckInAt("");
    setNewCheckOutAt("");
    setAdjustmentError(null);
    setDrawerOpen(true);
  }

  function closeAdjustmentDrawer() {
    if (busyAction === "adjustment") return;
    setDrawerOpen(false);
    setAdjustmentError(null);
  }

  async function submitAdjustment(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setAdjustmentError(null);

    if (!adjustmentRecordId.trim()) {
      setAdjustmentError("Select an attendance record or provide a record ID.");
      return;
    }
    if (!adjustmentReason.trim()) {
      setAdjustmentError("Provide a reason for the adjustment request.");
      return;
    }

    let checkInMs: number | null = null;
    let checkOutMs: number | null = null;
    let checkInIso: string | undefined;
    let checkOutIso: string | undefined;
    if (newCheckInAt) {
      const parsed = new Date(newCheckInAt);
      if (Number.isNaN(parsed.getTime())) {
        setAdjustmentError("Enter a valid check-in date and time.");
        return;
      }
      checkInMs = parsed.getTime();
      checkInIso = parsed.toISOString();
    }
    if (newCheckOutAt) {
      const parsed = new Date(newCheckOutAt);
      if (Number.isNaN(parsed.getTime())) {
        setAdjustmentError("Enter a valid check-out date and time.");
        return;
      }
      checkOutMs = parsed.getTime();
      checkOutIso = parsed.toISOString();
    }
    if (checkInMs !== null && checkOutMs !== null && checkOutMs <= checkInMs) {
      setAdjustmentError(
        "Corrected check-out time must be later than check-in time.",
      );
      return;
    }

    setBusyAction("adjustment");
    try {
      await hrmsClientPost<AttendanceAdjustment>("/me/attendance/adjustments", {
        attendanceRecordId: adjustmentRecordId.trim(),
        reason: adjustmentReason.trim(),
        newCheckInAt: checkInIso,
        newCheckOutAt: checkOutIso,
      });
      setDrawerOpen(false);
      setFeedback({
        tone: "success",
        message: "Adjustment request submitted for review.",
      });
      await fetchAttendance(appliedRange.from, appliedRange.to, false);
    } catch (err) {
      if (err instanceof HrmsClientError && err.status === 400) {
        setAdjustmentError(err.message || "Invalid adjustment request.");
      } else {
        setAdjustmentError(extractMessage(err));
      }
    } finally {
      setBusyAction(null);
    }
  }

  function handleSort(key: string) {
    if (sortKey === key) {
      setSortDirection((prev) => (prev === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(key);
      setSortDirection(key === "attendanceDate" ? "desc" : "asc");
    }
  }

  const visibleRecords = useMemo(() => {
    const filtered =
      statusFilter === "ALL"
        ? records
        : records.filter((r) => r.status.toUpperCase() === statusFilter);

    return [...filtered].sort((a, b) => {
      const dir = sortDirection === "asc" ? 1 : -1;
      switch (sortKey) {
        case "totalWorkMinutes":
          return ((a.totalWorkMinutes ?? -1) - (b.totalWorkMinutes ?? -1)) * dir;
        case "status":
          return a.status.localeCompare(b.status) * dir;
        case "workMode":
          return a.workMode.localeCompare(b.workMode) * dir;
        default:
          return a.attendanceDate.localeCompare(b.attendanceDate) * dir;
      }
    });
  }, [records, statusFilter, sortKey, sortDirection]);

  const columns: readonly DataTableColumn<AttendanceRecord>[] = [
    {
      key: "attendanceDate",
      header: "Date",
      sortable: true,
      render: (record) => (
        <span className={styles.cellPrimary}>
          {formatDateOnly(record.attendanceDate)}
        </span>
      ),
    },
    {
      key: "workMode",
      header: "Work mode",
      sortable: true,
      render: (record) => record.workMode || "—",
    },
    {
      key: "checkInAt",
      header: "Check in",
      render: (record) => (
        <span className={record.checkInAt ? undefined : styles.cellMuted}>
          {formatDateTime(record.checkInAt)}
        </span>
      ),
    },
    {
      key: "checkOutAt",
      header: "Check out",
      render: (record) => (
        <span className={record.checkOutAt ? undefined : styles.cellMuted}>
          {formatDateTime(record.checkOutAt)}
        </span>
      ),
    },
    {
      key: "totalWorkMinutes",
      header: "Duration",
      align: "right",
      sortable: true,
      render: (record) => formatDurationMinutes(record.totalWorkMinutes),
    },
    {
      key: "status",
      header: "Status",
      sortable: true,
      render: (record) => <StatusBadge value={record.status} showDot />,
    },
    {
      key: "actions",
      header: "Action",
      align: "right",
      render: (record) => (
        <ActionButton
          variant="ghost"
          size="sm"
          onClick={() => openAdjustmentDrawer(record)}
        >
          Request adjustment
        </ActionButton>
      ),
    },
  ];

  if (loading && records.length === 0) {
    return <LoadingState label="Loading attendance records…" />;
  }

  if (loadError) {
    return (
      <ErrorState
        title="Unable to load attendance data"
        message={loadError}
        onRetry={() => {
          setLoading(true);
          void fetchAttendance(appliedRange.from, appliedRange.to, true);
        }}
      />
    );
  }

  const isActionBusy = busyAction === "check-in" || busyAction === "check-out";

  return (
    <div className={styles.page}>
      <PageHeader
        eyebrow="Time & People"
        title="Attendance"
        subtitle="Record daily check-in and check-out times, review attendance history, and request timestamp adjustments."
        actions={
          <ActionButton
            variant="secondary"
            size="sm"
            onClick={() => openAdjustmentDrawer(null)}
          >
            Manual adjustment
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

      {/* Today's status & check-in/out strip */}
      <section className={styles.statusBar} aria-label="Today's attendance status">
        <div className={styles.statusInfo}>
          <div className={styles.statusTop}>
            <span className={styles.statusHeading}>
              Today · {formatDateOnly(todayIso)}
            </span>
            {todayRecord ? (
              <StatusBadge value={todayRecord.status} showDot />
            ) : (
              <StatusBadge value="NOT_CHECKED_IN" label="Not checked in" tone="neutral" />
            )}
          </div>
          <div className={styles.statusMetrics}>
            <div className={styles.metricItem}>
              <span className={styles.metricLabel}>Work mode</span>
              <span className={styles.metricVal}>
                {todayRecord?.workMode ?? "—"}
              </span>
            </div>
            <div className={styles.metricItem}>
              <span className={styles.metricLabel}>Check in</span>
              <span className={styles.metricVal}>
                {formatTime(todayRecord?.checkInAt)}
              </span>
            </div>
            <div className={styles.metricItem}>
              <span className={styles.metricLabel}>Check out</span>
              <span className={styles.metricVal}>
                {formatTime(todayRecord?.checkOutAt)}
              </span>
            </div>
            <div className={styles.metricItem}>
              <span className={styles.metricLabel}>Duration</span>
              <span className={styles.metricVal}>
                {formatDurationMinutes(todayRecord?.totalWorkMinutes)}
              </span>
            </div>
          </div>
        </div>

        <div className={styles.statusActions}>
          <ActionButton
            variant="primary"
            onClick={handleCheckIn}
            disabled={isActionBusy}
          >
            {busyAction === "check-in" ? "Checking in…" : "Check in"}
          </ActionButton>
          <ActionButton
            variant="secondary"
            onClick={handleCheckOut}
            disabled={isActionBusy}
          >
            {busyAction === "check-out" ? "Checking out…" : "Check out"}
          </ActionButton>
        </div>
      </section>

      {/* Attendance History Worklist */}
      <section className={styles.section} aria-labelledby="attendance-history-heading">
        <div className={styles.sectionHeader}>
          <h2 id="attendance-history-heading" className={styles.sectionHeading}>
            Attendance History
          </h2>
          {loading && records.length > 0 ? (
            <span className={styles.refreshingLabel} role="status" aria-live="polite">
              Refreshing records…
            </span>
          ) : null}
        </div>

        <FilterToolbar
          resultCount={`${visibleRecords.length} of ${records.length} ${records.length === 1 ? "record" : "records"}`}
          actions={
            <ActionButton variant="ghost" size="sm" onClick={clearDateFilter}>
              Reset
            </ActionButton>
          }
        >
          <div className={styles.dateFilterGroup}>
            <label className={styles.dateInputWrap}>
              <span>From</span>
              <input
                type="date"
                className={styles.dateInput}
                value={fromDate}
                onChange={(e) => setFromDate(e.target.value)}
                max={todayIso}
              />
            </label>
            <label className={styles.dateInputWrap}>
              <span>To</span>
              <input
                type="date"
                className={styles.dateInput}
                value={toDate}
                onChange={(e) => setToDate(e.target.value)}
                max={todayIso}
              />
            </label>
            <ActionButton variant="secondary" size="sm" onClick={applyDateFilter}>
              Apply
            </ActionButton>
            <ActionButton variant="ghost" size="sm" onClick={applyLast30Days}>
              Last 30 days
            </ActionButton>
          </div>
          <FilterSelect
            value={statusFilter}
            onChange={setStatusFilter}
            ariaLabel="Filter attendance by status"
            options={STATUS_FILTER_OPTIONS}
          />
        </FilterToolbar>

        {records.length === 0 ? (
          <EmptyState
            title="No attendance records found"
            description="Adjust the date range or check in to create today's record."
          />
        ) : (
          <DataTable
            caption="Attendance history"
            columns={columns}
            rows={visibleRecords}
            rowKey={(row) => row.id}
            sortKey={sortKey}
            sortDirection={sortDirection}
            onSort={handleSort}
            emptyMessage="No records match the selected status filter."
          />
        )}
      </section>

      {/* Pre-filled Adjustment Drawer */}
      <RecordDrawer
        open={drawerOpen}
        onClose={closeAdjustmentDrawer}
        eyebrow="Attendance Correction"
        title={
          selectedRecord
            ? `Adjust · ${formatDateOnly(selectedRecord.attendanceDate)}`
            : "Request Attendance Adjustment"
        }
        badge={
          selectedRecord ? (
            <StatusBadge value={selectedRecord.status} showDot />
          ) : undefined
        }
        footer={
          <>
            <ActionButton
              variant="secondary"
              size="sm"
              onClick={closeAdjustmentDrawer}
              disabled={busyAction === "adjustment"}
            >
              Cancel
            </ActionButton>
            <ActionButton
              variant="primary"
              size="sm"
              type="submit"
              form="attendance-adjustment-form"
              disabled={busyAction === "adjustment"}
            >
              {busyAction === "adjustment"
                ? "Submitting…"
                : "Submit adjustment"}
            </ActionButton>
          </>
        }
      >
        {selectedRecord ? (
          <dl className={styles.recordSummary}>
            <div className={styles.summaryPair}>
              <dt>Date</dt>
              <dd>{formatDateOnly(selectedRecord.attendanceDate)}</dd>
            </div>
            <div className={styles.summaryPair}>
              <dt>Work mode</dt>
              <dd>{selectedRecord.workMode || "—"}</dd>
            </div>
            <div className={styles.summaryPair}>
              <dt>Recorded check in</dt>
              <dd>{formatDateTime(selectedRecord.checkInAt)}</dd>
            </div>
            <div className={styles.summaryPair}>
              <dt>Recorded check out</dt>
              <dd>{formatDateTime(selectedRecord.checkOutAt)}</dd>
            </div>
          </dl>
        ) : null}

        {adjustmentError ? (
          <FeedbackBanner tone="error" message={adjustmentError} />
        ) : null}

        <form
          id="attendance-adjustment-form"
          className={styles.drawerForm}
          onSubmit={submitAdjustment}
        >
          {!selectedRecord ? (
            <FormField
              id="adjustmentRecordId"
              label="Attendance record ID"
              required
              hint="Tip: use 'Request adjustment' on a history row to pre-fill this automatically."
            >
              <input
                id="adjustmentRecordId"
                type="text"
                className={formFieldStyles.control}
                value={adjustmentRecordId}
                onChange={(e) => setAdjustmentRecordId(e.target.value)}
                placeholder="Record UUID"
                required
                disabled={busyAction === "adjustment"}
              />
            </FormField>
          ) : null}

          <FormField
            id="newCheckInAt"
            label="Corrected check-in time"
            hint="Optional. Converted to UTC on submission."
          >
            <input
              id="newCheckInAt"
              type="datetime-local"
              className={formFieldStyles.control}
              value={newCheckInAt}
              onChange={(e) => setNewCheckInAt(e.target.value)}
              disabled={busyAction === "adjustment"}
            />
          </FormField>

          <FormField
            id="newCheckOutAt"
            label="Corrected check-out time"
            hint="Optional. Converted to UTC on submission."
          >
            <input
              id="newCheckOutAt"
              type="datetime-local"
              className={formFieldStyles.control}
              value={newCheckOutAt}
              onChange={(e) => setNewCheckOutAt(e.target.value)}
              disabled={busyAction === "adjustment"}
            />
          </FormField>

          <FormField
            id="adjustmentReason"
            label="Reason"
            required
            hint={`${adjustmentReason.length} / 255 characters`}
          >
            <textarea
              id="adjustmentReason"
              className={formFieldStyles.textarea}
              value={adjustmentReason}
              onChange={(e) => setAdjustmentReason(e.target.value)}
              maxLength={255}
              rows={3}
              placeholder="Explain why this attendance timestamp needs correction"
              required
              disabled={busyAction === "adjustment"}
            />
          </FormField>
        </form>

        <p className={styles.drawerNote}>
          Submitted adjustments are routed to HR for review. Adjustment request
          history is not yet exposed by the backend API.
        </p>
      </RecordDrawer>
    </div>
  );
}

function buildDateQuery(from: string, to: string): string {
  const params = new URLSearchParams();
  if (from) params.set("from", from);
  if (to) params.set("to", to);
  const s = params.toString();
  return s ? `?${s}` : "";
}

function extractMessage(err: unknown): string {
  if (err instanceof Error && err.message) {
    return err.message;
  }
  return "An unexpected error occurred.";
}
