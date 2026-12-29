"use client";

import { useEffect, useState, type FormEvent } from "react";
import {
  hrmsClientGet,
  hrmsClientPost,
  HrmsClientError,
} from "@/lib/hrms-api-client";
import type {
  LeaveBalance,
  LeavePolicy,
  LeaveRequest,
  PageResponse,
} from "@/types/hrms";
import styles from "./leave.module.css";

export default function LeavePage() {
  const [balances, setBalances] = useState<LeaveBalance[]>([]);
  const [policies, setPolicies] = useState<LeavePolicy[]>([]);
  const [requests, setRequests] = useState<LeaveRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  // Form state
  const [leavePolicyId, setLeavePolicyId] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [reason, setReason] = useState("");

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    setLoading(true);
    setLoadError(null);
    try {
      const [balancesData, policiesData, requestsData] = await Promise.all([
        hrmsClientGet<LeaveBalance[]>("/me/leave-balances"),
        hrmsClientGet<PageResponse<LeavePolicy>>("/leave/leave-policies"),
        hrmsClientGet<{ content: LeaveRequest[] }>("/me/leave-requests"),
      ]);
      setBalances(balancesData);
      setPolicies(policiesData.content);
      setRequests(requestsData.content ?? []);
    } catch (err) {
      setLoadError(extractMessage(err));
    } finally {
      setLoading(false);
    }
  }

  async function submitLeave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitError(null);
    setSuccess(null);
    setSubmitting(true);

    try {
      await hrmsClientPost<LeaveRequest>("/me/leave-requests", {
        leavePolicyId,
        startDate,
        endDate,
        reason: reason || undefined,
      });
      setSuccess("Leave request submitted successfully.");
      setLeavePolicyId("");
      setStartDate("");
      setEndDate("");
      setReason("");
      await loadData();
    } catch (err) {
      if (err instanceof HrmsClientError) {
        setSubmitError(
          err.status === 400
            ? (err.message ?? "Invalid leave request. Please check your details.")
            : err.message ?? "Unable to submit leave request.",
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

  const policyById = new Map(policies.map((p) => [p.id, p]));

  return (
    <div className={styles.leavePage}>
      <div className={styles.header}>
        <h1>Leave Management</h1>
        <p>
          View your leave balances, request history, and submit new leave
          requests.
        </p>
      </div>

      {success && (
        <SuccessBanner message={success} onDismiss={() => setSuccess(null)} />
      )}

      <section className={styles.balancesSection} aria-labelledby="balances-heading">
        <h2 id="balances-heading">Leave Balances</h2>
        {balances.length === 0 ? (
          <p className={styles.empty}>No leave balance records found.</p>
        ) : (
          <div className={styles.balanceGrid}>
            {balances.map((balance) => {
              const policy = policyById.get(balance.leavePolicyId);
              return (
                <LeaveBalanceCard
                  key={balance.id}
                  policy={policy}
                  balance={balance}
                />
              );
            })}
          </div>
        )}
      </section>

      <section className={styles.requestSection} aria-labelledby="request-heading">
        <h2 id="request-heading">Leave Request History</h2>
        {requests.length === 0 ? (
          <p className={styles.empty}>No leave requests found.</p>
        ) : (
          <LeaveRequestTable requests={requests} policies={policies} />
        )}
      </section>

      <section className={styles.requestFormSection} aria-labelledby="request-form-heading">
        <h2 id="request-form-heading">Request Leave</h2>
        {submitError && (
          <div className={styles.errorInline} role="alert">
            {submitError}
          </div>
        )}
        <LeaveRequestForm
          policies={policies}
          leavePolicyId={leavePolicyId}
          setLeavePolicyId={setLeavePolicyId}
          startDate={startDate}
          setStartDate={setStartDate}
          endDate={endDate}
          setEndDate={setEndDate}
          reason={reason}
          setReason={setReason}
          submitting={submitting}
          onSubmit={submitLeave}
        />
      </section>
    </div>
  );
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
      <p>Loading leave data...</p>
    </div>
  );
}

function ErrorState({ error, onRetry }: { error: string; onRetry: () => void }) {
  return (
    <div className={styles.errorState}>
      <h2>Unable to load leave data</h2>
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

function LeaveBalanceCard({
  policy,
  balance,
}: {
  policy: LeavePolicy | undefined;
  balance: LeaveBalance;
}) {
  return (
    <div className={styles.balanceCard}>
      <h3>{policy?.name || "Leave Balance"}</h3>
      <p className={styles.code}>{policy?.code || "-"}</p>
      <div className={styles.balanceRow}>
        <span className={styles.label}>Available</span>
        <span className={styles.value}>{balance.availableDays}</span>
        <span className={styles.unit}>days</span>
      </div>
      <div className={styles.balanceRow}>
        <span className={styles.label}>Opening</span>
        <span className={styles.value}>{balance.openingBalance}</span>
      </div>
      <div className={styles.balanceRow}>
        <span className={styles.label}>Used</span>
        <span className={styles.value}>{balance.usedDays}</span>
      </div>
      <div className={styles.balanceRow}>
        <span className={styles.label}>Accrued</span>
        <span className={styles.value}>{balance.accruedDays}</span>
      </div>
      <p className={styles.year}>Leave year: {balance.leaveYear}</p>
    </div>
  );
}

function LeaveRequestTable({
  requests,
  policies,
}: {
  requests: LeaveRequest[];
  policies: LeavePolicy[];
}) {
  const policyById = new Map(policies.map((p) => [p.id, p]));
  const statusStyles: Record<string, string> = {
    PENDING: styles.statusPending ?? "",
    APPROVED: styles.statusApproved ?? "",
    REJECTED: styles.statusRejected ?? "",
  };
  return (
    <table className={styles.requestTable} aria-label="Leave request history">
      <thead>
        <tr>
          <th>Leave type</th>
          <th>Period</th>
          <th>Days</th>
          <th>Status</th>
          <th>Submitted</th>
          <th>Reason</th>
        </tr>
      </thead>
      <tbody>
        {requests.map((request) => {
          const policy = policyById.get(request.leavePolicyId);
          const statusClass = `${styles.status ?? ""} ${
            statusStyles[request.status] ?? ""
          }`;
          return (
            <tr key={request.id} className={styles.requestRow}>
              <td>{policy?.name || "Unknown"}</td>
              <td>
                {new Date(request.startDate).toLocaleDateString()} —{" "}
                {new Date(request.endDate).toLocaleDateString()}
              </td>
              <td>{request.requestedDays}</td>
              <td>
                <span className={statusClass}>{request.status}</span>
              </td>
              <td>{new Date(request.submittedAt).toLocaleDateString()}</td>
              <td>{request.reason || "-"}</td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}

function LeaveRequestForm({
  policies,
  leavePolicyId,
  setLeavePolicyId,
  startDate,
  setStartDate,
  endDate,
  setEndDate,
  reason,
  setReason,
  submitting,
  onSubmit,
}: {
  policies: LeavePolicy[];
  leavePolicyId: string;
  setLeavePolicyId: (id: string) => void;
  startDate: string;
  setStartDate: (date: string) => void;
  endDate: string;
  setEndDate: (date: string) => void;
  reason: string;
  setReason: (text: string) => void;
  submitting: boolean;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
}) {
  return (
    <form className={styles.requestForm} onSubmit={onSubmit}>
      <div className={styles.formGrid}>
        <div className={styles.formField}>
          <label htmlFor="leavePolicyId">Leave type</label>
          <select
            id="leavePolicyId"
            value={leavePolicyId}
            onChange={(e) => setLeavePolicyId(e.target.value)}
            disabled={submitting}
            required
          >
            <option value="">Select leave type</option>
            {policies.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name} ({p.code})
              </option>
            ))}
          </select>
        </div>
        <div className={styles.formField}>
          <label htmlFor="startDate">Start date</label>
          <input
            id="startDate"
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            disabled={submitting}
            required
          />
        </div>
        <div className={styles.formField}>
          <label htmlFor="endDate">End date</label>
          <input
            id="endDate"
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            disabled={submitting}
            required
          />
        </div>
        <div className={`${styles.formField} ${styles.fullWidth}`}>
          <label htmlFor="reason">Reason / remarks</label>
          <textarea
            id="reason"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            disabled={submitting}
            maxLength={255}
            rows={3}
          />
        </div>
      </div>
      <button type="submit" disabled={submitting} className={styles.submitButton}>
        {submitting ? "Submitting…" : "Submit request"}
      </button>
    </form>
  );
}
