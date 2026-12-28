"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import {
  hrmsClientGet,
  hrmsClientPost,
  HrmsClientError,
} from "@/lib/hrms-api-client";
import type { AttendanceRecord, AttendanceAdjustment } from "@/types/hrms";
import styles from "./attendance.module.css";

export default function AttendancePage() {
  const [records, setRecords] = useState<AttendanceRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");

  const [adjustmentRecordId, setAdjustmentRecordId] = useState("");
  const [adjustmentReason, setAdjustmentReason] = useState("");
  const [newCheckInAt, setNewCheckInAt] = useState("");
  const [newCheckOutAt, setNewCheckOutAt] = useState("");

  const loadData = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const data = await hrmsClientGet<{ content: AttendanceRecord[] }>(
        `/me/attendance${qs(fromDate, toDate)}`,
      );
      setRecords(data.content ?? []);
    } catch (err) {
      setLoadError(extractMessage(err));
    } finally {
      setLoading(false);
    }
  }, [fromDate, toDate]);

  useEffect(() => {
    const timer = setTimeout(() => {
      void loadData();
    }, 0);
    return () => clearTimeout(timer);
  }, [loadData]);

  async function checkIn() {
    setSubmitError(null);
    setSubmitting(true);
    try {
      await hrmsClientPost<AttendanceRecord>("/me/attendance/check-in", {});
      setSuccess("Checked in successfully.");
      await loadData();
    } catch (err) {
      setSubmitError(extractMessage(err));
    } finally {
      setSubmitting(false);
    }
  }

  async function checkOut() {
    setSubmitError(null);
    setSubmitting(true);
    try {
      await hrmsClientPost<AttendanceRecord>("/me/attendance/check-out", {});
      setSuccess("Checked out successfully.");
      await loadData();
    } catch (err) {
      setSubmitError(extractMessage(err));
    } finally {
      setSubmitting(false);
    }
  }

  async function requestAdjustment(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitError(null);
    setSubmitting(true);
    try {
      await hrmsClientPost<AttendanceAdjustment>("/me/attendance/adjustments", {
        attendanceRecordId: adjustmentRecordId,
        reason: adjustmentReason,
        newCheckInAt: newCheckInAt ? toUtcIso(newCheckInAt) : undefined,
        newCheckOutAt: newCheckOutAt ? toUtcIso(newCheckOutAt) : undefined,
      });
      setSuccess("Adjustment request submitted.");
      setAdjustmentRecordId("");
      setAdjustmentReason("");
      setNewCheckInAt("");
      setNewCheckOutAt("");
      await loadData();
    } catch (err) {
      if (err instanceof HrmsClientError) {
        setSubmitError(
          err.status === 400
            ? (err.message ?? "Invalid adjustment request.")
            : err.message ?? "Unable to request adjustment.",
        );
      } else {
        setSubmitError(extractMessage(err));
      }
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return <LoadingState />;
  }

  if (loadError) {
    return <ErrorState error={loadError} onRetry={loadData} />;
  }

  const today = new Date().toISOString().split("T")[0]!;

  return (
    <div className={styles.attendancePage}>
      <div className={styles.header}>
        <h1>Attendance</h1>
        <p>Record your check-in/check-out and view your attendance history.</p>
      </div>

      {success && <SuccessBanner message={success} onDismiss={() => setSuccess(null)} />}

      <section className={styles.actionsSection} aria-label="Attendance actions">
        <h2>Record Attendance</h2>
        <div className={styles.actionButtons}>
          <button
            type="button"
            onClick={checkIn}
            disabled={submitting}
            className={styles.checkInButton}
          >
            {submitting ? "Processing…" : "Check In"}
          </button>
          <button
            type="button"
            onClick={checkOut}
            disabled={submitting}
            className={styles.checkOutButton}
          >
            {submitting ? "Processing…" : "Check Out"}
          </button>
        </div>
      </section>

      <section className={styles.filterSection}>
        <h2>Attendance History</h2>
        <div className={styles.filterRow}>
          <label>
            From
            <input
              type="date"
              value={fromDate}
              onChange={(e) => setFromDate(e.target.value)}
              max={today}
            />
          </label>
          <label>
            To
            <input
              type="date"
              value={toDate}
              onChange={(e) => setToDate(e.target.value)}
              max={today}
            />
          </label>
          <button type="button" onClick={loadData} className={styles.filterButton}>
            Apply
          </button>
          <button
            type="button"
            onClick={() => {
              const today = new Date().toISOString().split("T")[0]!;
              const lastMonth = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)
                .toISOString()
                .split("T")[0]!;
              setFromDate(lastMonth);
              setToDate(today);
              loadData();
            }}
            className={`${styles.filterButton} ${styles.filterButtonSecondary}`}
          >
            Last 30 days
          </button>
        </div>
        {records.length === 0 ? (
          <p className={styles.empty}>No attendance records found.</p>
        ) : (
          <AttendanceTable records={records} />
        )}
      </section>

      <section className={styles.adjustmentSection}>
        <h2>Request Adjustment</h2>
        {submitError && (
          <div className={styles.errorInline} role="alert">{submitError}</div>
        )}
        <form className={styles.adjustmentForm} onSubmit={requestAdjustment}>
          <div className={styles.formGrid}>
            <div className={styles.formField}>
              <label htmlFor="adjustmentRecordId">Attendance record ID</label>
              <input
                id="adjustmentRecordId"
                type="text"
                value={adjustmentRecordId}
                onChange={(e) => setAdjustmentRecordId(e.target.value)}
                disabled={submitting}
                placeholder="Record UUID"
                required
              />
            </div>
            <div className={styles.formField}>
              <label htmlFor="adjustmentReason">Reason</label>
              <textarea
                id="adjustmentReason"
                value={adjustmentReason}
                onChange={(e) => setAdjustmentReason(e.target.value)}
                disabled={submitting}
                required
                maxLength={255}
                rows={3}
              />
            </div>
            <div className={styles.formField}>
              <label htmlFor="newCheckInAt">New check-in (optional)</label>
              <input
                id="newCheckInAt"
                type="datetime-local"
                value={newCheckInAt}
                onChange={(e) => setNewCheckInAt(String(e.target.value))}
                disabled={submitting}
              />
            </div>
            <div className={styles.formField}>
              <label htmlFor="newCheckOutAt">New check-out (optional)</label>
              <input
                id="newCheckOutAt"
                type="datetime-local"
                value={newCheckOutAt}
                onChange={(e) => setNewCheckOutAt(String(e.target.value))}
                disabled={submitting}
              />
            </div>
          </div>
          <button type="submit" disabled={submitting} className={styles.submitButton}>
            {submitting ? "Submitting…" : "Request adjustment"}
          </button>
        </form>
      </section>
    </div>
  );
}

function qs(from: string, to: string): string {
  const params = new URLSearchParams();
  if (from) params.set("from", from);
  if (to) params.set("to", to);
  const s = params.toString();
  return s ? `?${s}` : "";
}

/**
 * Convert a `datetime-local` input value (local time, no timezone) to a UTC
 * ISO string. The backend AttendanceDtos.AdjustmentRequest expects `Instant`
 * (UTC) for newCheckInAt / newCheckOutAt.
 */
function toUtcIso(localDateTime: string): string {
  return new Date(localDateTime).toISOString();
}

function extractMessage(err: unknown): string {
  if (err instanceof Error) {
    return err.message ?? "An unexpected error occurred.";
  }
  return "An unexpected error occurred.";
}

function LoadingState() {
  return (
    <div className={styles.loadingState}>
      <p>Loading attendance data...</p>
    </div>
  );
}

function ErrorState({ error, onRetry }: { error: string; onRetry: () => void }) {
  return (
    <div className={styles.errorState}>
      <h2>Unable to load attendance data</h2>
      <p>{error}</p>
      <button type="button" onClick={onRetry}>Try again</button>
    </div>
  );
}

function SuccessBanner({ message, onDismiss }: { message: string; onDismiss: () => void }) {
  return (
    <div className={styles.successBanner} role="status" aria-live="polite">
      <p>{message}</p>
      <button type="button" onClick={onDismiss} className={styles.dismiss}>
        Dismiss
      </button>
    </div>
  );
}

function AttendanceTable({ records }: { records: AttendanceRecord[] }) {
  const statusStyles: Record<string, string> = {
    PRESENT: styles.statusPresent ?? "",
    ABSENT: styles.statusAbsent ?? "",
    LATE: styles.statusLate ?? "",
  };
  return (
    <table className={styles.attendanceTable} aria-label="Attendance history">
      <thead>
        <tr>
          <th>Date</th>
          <th>Work mode</th>
          <th>Check in</th>
          <th>Check out</th>
          <th>Work minutes</th>
          <th>Status</th>
        </tr>
      </thead>
      <tbody>
        {records.map((record) => (
          <tr key={record.id} className={styles.recordRow}>
            <td>{new Date(record.attendanceDate).toLocaleDateString()}</td>
            <td>{record.workMode}</td>
            <td>{record.checkInAt ? new Date(record.checkInAt).toLocaleString() : "-"}</td>
            <td>{record.checkOutAt ? new Date(record.checkOutAt).toLocaleString() : "-"}</td>
            <td>{record.totalWorkMinutes ?? "-"}</td>
            <td>
              <span className={`${styles.status ?? ""} ${statusStyles[record.status] ?? ""}`}>
                {record.status}
              </span>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
