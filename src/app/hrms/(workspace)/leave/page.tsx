"use client";

import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import {
  ActionButton,
  ConfirmDialog,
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
  type DataTableColumn,
  type SortDirection,
} from "@/components/hrms/ui";
import {
  hrmsClientGet,
  hrmsClientPost,
  HrmsClientError,
} from "@/lib/hrms-api-client";
import { formatDateOnly } from "@/lib/hrms-format";
import type {
  LeaveBalance,
  LeavePolicy,
  LeaveRequest,
  PageResponse,
} from "@/types/hrms";
import styles from "./leave.module.css";

const STATUS_FILTER_OPTIONS = [
  { value: "ALL", label: "All statuses" },
  { value: "PENDING", label: "Pending" },
  { value: "APPROVED", label: "Approved" },
  { value: "REJECTED", label: "Rejected" },
  { value: "CANCELLED", label: "Cancelled" },
] as const;

export default function LeavePage() {
  const [balances, setBalances] = useState<LeaveBalance[]>([]);
  const [policies, setPolicies] = useState<LeavePolicy[]>([]);
  const [requests, setRequests] = useState<LeaveRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{
    tone: "success" | "error";
    message: string;
  } | null>(null);

  // Filters & sorting
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [policyFilter, setPolicyFilter] = useState("ALL");
  const [sortKey, setSortKey] = useState<string>("submittedAt");
  const [sortDirection, setSortDirection] = useState<SortDirection>("desc");

  // Request Leave drawer
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [leavePolicyId, setLeavePolicyId] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [reason, setReason] = useState("");

  // Cancel confirmation dialog
  const [cancelTarget, setCancelTarget] = useState<LeaveRequest | null>(null);
  const [cancelling, setCancelling] = useState(false);

  const reloadData = useCallback(async (showSpinner = false) => {
    if (showSpinner) setLoading(true);
    setLoadError(null);
    try {
      const [balancesData, policiesData, requestsData] = await Promise.all([
        hrmsClientGet<LeaveBalance[]>("/me/leave-balances"),
        hrmsClientGet<PageResponse<LeavePolicy>>("/leave/leave-policies"),
        hrmsClientGet<PageResponse<LeaveRequest>>("/me/leave-requests"),
      ]);
      setBalances(Array.isArray(balancesData) ? balancesData : []);
      setPolicies(Array.isArray(policiesData.content) ? policiesData.content : []);
      setRequests(Array.isArray(requestsData.content) ? requestsData.content : []);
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
        const [balancesData, policiesData, requestsData] = await Promise.all([
          hrmsClientGet<LeaveBalance[]>("/me/leave-balances"),
          hrmsClientGet<PageResponse<LeavePolicy>>("/leave/leave-policies"),
          hrmsClientGet<PageResponse<LeaveRequest>>("/me/leave-requests"),
        ]);
        if (!active) return;
        setBalances(Array.isArray(balancesData) ? balancesData : []);
        setPolicies(
          Array.isArray(policiesData.content) ? policiesData.content : [],
        );
        setRequests(
          Array.isArray(requestsData.content) ? requestsData.content : [],
        );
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

  const policyById = useMemo(
    () => new Map(policies.map((p) => [p.id, p])),
    [policies],
  );
  const activePolicies = useMemo(
    () => policies.filter((p) => p.isActive),
    [policies],
  );
  const balancesByPolicyId = useMemo(() => {
    const map = new Map<string, LeaveBalance[]>();
    for (const balance of balances) {
      const existing = map.get(balance.leavePolicyId);
      if (existing) {
        existing.push(balance);
      } else {
        map.set(balance.leavePolicyId, [balance]);
      }
    }
    return map;
  }, [balances]);

  const policyFilterOptions = useMemo(() => {
    return [
      { value: "ALL", label: "All leave types" },
      ...policies.map((p) => ({ value: p.id, label: `${p.name} (${p.code})` })),
    ];
  }, [policies]);

  const filteredRequests = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = requests.filter((req) => {
      if (statusFilter !== "ALL" && req.status.toUpperCase() !== statusFilter) {
        return false;
      }
      if (policyFilter !== "ALL" && req.leavePolicyId !== policyFilter) {
        return false;
      }
      if (q) {
        const policyName = policyById.get(req.leavePolicyId)?.name ?? "";
        const haystack = `${policyName} ${req.reason ?? ""} ${req.status}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      const dir = sortDirection === "asc" ? 1 : -1;
      switch (sortKey) {
        case "startDate":
          return a.startDate.localeCompare(b.startDate) * dir;
        case "requestedDays":
          return (
            (Number.parseFloat(a.requestedDays) -
              Number.parseFloat(b.requestedDays)) *
            dir
          );
        case "status":
          return a.status.localeCompare(b.status) * dir;
        default:
          return a.submittedAt.localeCompare(b.submittedAt) * dir;
      }
    });
  }, [requests, search, statusFilter, policyFilter, sortKey, sortDirection, policyById]);

  function openRequestDrawer() {
    setSubmitError(null);
    setDrawerOpen(true);
  }

  function closeRequestDrawer() {
    if (submitting) return;
    setDrawerOpen(false);
    setSubmitError(null);
  }

  async function submitLeave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitError(null);

    if (!leavePolicyId) {
      setSubmitError("Select a leave type.");
      return;
    }
    if (!startDate || !endDate) {
      setSubmitError("Select both start and end dates.");
      return;
    }
    if (endDate < startDate) {
      setSubmitError("End date cannot be earlier than start date.");
      return;
    }

    setSubmitting(true);
    try {
      await hrmsClientPost<LeaveRequest>("/me/leave-requests", {
        leavePolicyId,
        startDate,
        endDate,
        reason: reason.trim() || undefined,
      });
      setDrawerOpen(false);
      setLeavePolicyId("");
      setStartDate("");
      setEndDate("");
      setReason("");
      setFeedback({
        tone: "success",
        message: "Leave request submitted successfully.",
      });
      await reloadData(false);
    } catch (err) {
      if (err instanceof HrmsClientError && err.status === 400) {
        setSubmitError(
          err.message || "Invalid leave request. Please check your details.",
        );
      } else {
        setSubmitError(extractMessage(err));
      }
    } finally {
      setSubmitting(false);
    }
  }

  async function confirmCancelRequest() {
    if (!cancelTarget) return;
    setCancelling(true);
    setFeedback(null);
    try {
      await hrmsClientPost<LeaveRequest>(
        `/me/leave-requests/${encodeURIComponent(cancelTarget.id)}/cancel`,
        {},
      );
      setCancelTarget(null);
      setFeedback({
        tone: "success",
        message: "Leave request cancelled.",
      });
      await reloadData(false);
    } catch (err) {
      setCancelTarget(null);
      setFeedback({ tone: "error", message: extractMessage(err) });
    } finally {
      setCancelling(false);
    }
  }

  function handleSort(key: string) {
    if (sortKey === key) {
      setSortDirection((prev) => (prev === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(key);
      setSortDirection(key === "submittedAt" || key === "startDate" ? "desc" : "asc");
    }
  }

  function resetFilters() {
    setSearch("");
    setStatusFilter("ALL");
    setPolicyFilter("ALL");
  }

  const balanceColumns: readonly DataTableColumn<LeaveBalance>[] = [
    {
      key: "policy",
      header: "Leave policy",
      render: (b) => {
        const policy = policyById.get(b.leavePolicyId);
        return (
          <div>
            <span className={styles.cellPrimary}>
              {policy?.name ?? "Leave Balance"}
            </span>
            {policy?.code ? (
              <span className={styles.cellCode}>{policy.code}</span>
            ) : null}
          </div>
        );
      },
    },
    {
      key: "paid",
      header: "Type",
      render: (b) => {
        const policy = policyById.get(b.leavePolicyId);
        if (!policy) return "—";
        return (
          <StatusBadge
            value={policy.isPaid ? "PAID" : "UNPAID"}
            label={policy.isPaid ? "Paid" : "Unpaid"}
            tone={policy.isPaid ? "info" : "neutral"}
          />
        );
      },
    },
    {
      key: "leaveYear",
      header: "Year",
      align: "right",
      render: (b) => b.leaveYear,
    },
    {
      key: "openingBalance",
      header: "Opening",
      align: "right",
      render: (b) => b.openingBalance,
    },
    {
      key: "accruedDays",
      header: "Accrued",
      align: "right",
      render: (b) => b.accruedDays,
    },
    {
      key: "usedDays",
      header: "Used",
      align: "right",
      render: (b) => b.usedDays,
    },
    {
      key: "availableDays",
      header: "Available",
      align: "right",
      render: (b) => (
        <span className={styles.availableValue}>{b.availableDays}</span>
      ),
    },
  ];

  const requestColumns: readonly DataTableColumn<LeaveRequest>[] = [
    {
      key: "leavePolicyId",
      header: "Leave type",
      render: (req) => {
        const policy = policyById.get(req.leavePolicyId);
        return (
          <span className={styles.cellPrimary}>
            {policy?.name ?? "Unknown policy"}
          </span>
        );
      },
    },
    {
      key: "startDate",
      header: "Period",
      sortable: true,
      render: (req) =>
        `${formatDateOnly(req.startDate)} – ${formatDateOnly(req.endDate)}`,
    },
    {
      key: "requestedDays",
      header: "Days",
      align: "right",
      sortable: true,
      render: (req) => req.requestedDays,
    },
    {
      key: "status",
      header: "Status",
      sortable: true,
      render: (req) => <StatusBadge value={req.status} showDot />,
    },
    {
      key: "submittedAt",
      header: "Submitted",
      sortable: true,
      render: (req) => formatDateOnly(req.submittedAt),
    },
    {
      key: "reason",
      header: "Reason",
      render: (req) => (
        <span className={styles.reasonCell} title={req.reason ?? undefined}>
          {req.reason || "—"}
        </span>
      ),
    },
    {
      key: "actions",
      header: "Action",
      align: "right",
      render: (req) =>
        req.status.toUpperCase() === "PENDING" ? (
          <ActionButton
            variant="danger"
            size="sm"
            onClick={() => setCancelTarget(req)}
          >
            Cancel
          </ActionButton>
        ) : (
          "—"
        ),
    },
  ];

  const selectedPolicyBalance = useMemo(() => {
    if (!leavePolicyId) return null;
    const matches = balancesByPolicyId.get(leavePolicyId) ?? [];
    if (matches.length === 0) return null;
    if (matches.length === 1) return matches[0]!;

    const selectedYear = startDate ? Number(startDate.slice(0, 4)) : NaN;
    if (Number.isInteger(selectedYear)) {
      return matches.find((b) => b.leaveYear === selectedYear) ?? null;
    }

    const currentYear = new Date().getFullYear();
    return matches.find((b) => b.leaveYear === currentYear) ?? null;
  }, [leavePolicyId, startDate, balancesByPolicyId]);

  if (loading) {
    return <LoadingState label="Loading leave data…" />;
  }

  if (loadError) {
    return (
      <ErrorState
        title="Unable to load leave data"
        message={loadError}
        onRetry={() => void reloadData(true)}
      />
    );
  }

  return (
    <div className={styles.page}>
      <PageHeader
        eyebrow="Time & People"
        title="Leave Management"
        subtitle="Review available leave balances, track submitted requests, and submit new leave applications."
        actions={
          <ActionButton variant="primary" onClick={openRequestDrawer}>
            Request leave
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

      {/* Leave Balances */}
      <section className={styles.section} aria-labelledby="balances-heading">
        <div className={styles.sectionHeader}>
          <h2 id="balances-heading" className={styles.sectionHeading}>
            Leave Balances
          </h2>
          <span className={styles.sectionMeta}>
            {balances.length} {balances.length === 1 ? "record" : "records"}
          </span>
        </div>

        {balances.length === 0 ? (
          <EmptyState
            compact
            title="No leave balance records found"
            description="Assigned leave balances will appear here once configured by HR."
          />
        ) : (
          <DataTable
            caption="Leave balances"
            columns={balanceColumns}
            rows={balances}
            rowKey={(row) => row.id}
          />
        )}
      </section>

      {/* Request History */}
      <section className={styles.section} aria-labelledby="requests-heading">
        <div className={styles.sectionHeader}>
          <h2 id="requests-heading" className={styles.sectionHeading}>
            Request History
          </h2>
          <span className={styles.sectionMeta}>
            Showing latest page (up to 20 requests)
          </span>
        </div>

        <FilterToolbar
          resultCount={`${filteredRequests.length} of ${requests.length}`}
          actions={
            search || statusFilter !== "ALL" || policyFilter !== "ALL" ? (
              <ActionButton variant="ghost" size="sm" onClick={resetFilters}>
                Reset
              </ActionButton>
            ) : null
          }
        >
          <SearchInput
            value={search}
            onChange={setSearch}
            placeholder="Search leave type or reason…"
            ariaLabel="Search leave requests"
          />
          <FilterSelect
            value={statusFilter}
            onChange={setStatusFilter}
            ariaLabel="Filter leave requests by status"
            options={STATUS_FILTER_OPTIONS}
          />
          {policies.length > 0 ? (
            <FilterSelect
              value={policyFilter}
              onChange={setPolicyFilter}
              ariaLabel="Filter leave requests by leave type"
              options={policyFilterOptions}
            />
          ) : null}
        </FilterToolbar>

        {requests.length === 0 ? (
          <EmptyState
            title="No leave requests found"
            description="Use 'Request leave' to submit your first leave application."
          />
        ) : (
          <DataTable
            caption="Leave request history"
            columns={requestColumns}
            rows={filteredRequests}
            rowKey={(row) => row.id}
            sortKey={sortKey}
            sortDirection={sortDirection}
            onSort={handleSort}
            emptyMessage="No leave requests match the active filters."
          />
        )}
      </section>

      {/* Request Leave Drawer */}
      <RecordDrawer
        open={drawerOpen}
        onClose={closeRequestDrawer}
        eyebrow="New Application"
        title="Request Leave"
        footer={
          <>
            <ActionButton
              variant="secondary"
              size="sm"
              onClick={closeRequestDrawer}
              disabled={submitting}
            >
              Cancel
            </ActionButton>
            <ActionButton
              variant="primary"
              size="sm"
              type="submit"
              form="leave-request-form"
              disabled={submitting || activePolicies.length === 0}
            >
              {submitting ? "Submitting…" : "Submit request"}
            </ActionButton>
          </>
        }
      >
        {activePolicies.length === 0 ? (
          <FeedbackBanner
            tone="warning"
            title="No active leave policies available"
            message={
              policies.length === 0
                ? "No leave policies were returned by the server. Contact HR before submitting a leave request."
                : "No active leave policies are available for new requests. Contact HR if this is unexpected."
            }
          />
        ) : null}

        {submitError ? (
          <FeedbackBanner tone="error" message={submitError} />
        ) : null}

        <form
          id="leave-request-form"
          className={styles.drawerForm}
          onSubmit={submitLeave}
        >
          <FormField id="leavePolicyId" label="Leave type" required>
            <select
              id="leavePolicyId"
              className={formFieldStyles.control}
              value={leavePolicyId}
              onChange={(e) => setLeavePolicyId(e.target.value)}
              disabled={submitting || activePolicies.length === 0}
              required
            >
              <option value="">Select leave type</option>
              {activePolicies.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} ({p.code}){p.isPaid ? " — Paid" : " — Unpaid"}
                </option>
              ))}
            </select>
          </FormField>

          {selectedPolicyBalance ? (
            <div className={styles.balanceHintBox}>
              <span>Available balance ({selectedPolicyBalance.leaveYear})</span>
              <strong>{selectedPolicyBalance.availableDays} days</strong>
            </div>
          ) : null}

          <div className={styles.dateRow}>
            <FormField id="startDate" label="Start date" required>
              <input
                id="startDate"
                type="date"
                className={formFieldStyles.control}
                value={startDate}
                onChange={(e) => {
                  const val = e.target.value;
                  setStartDate(val);
                  if (endDate && endDate < val) {
                    setEndDate(val);
                  }
                }}
                disabled={submitting || activePolicies.length === 0}
                required
              />
            </FormField>

            <FormField id="endDate" label="End date" required>
              <input
                id="endDate"
                type="date"
                className={formFieldStyles.control}
                value={endDate}
                min={startDate || undefined}
                onChange={(e) => setEndDate(e.target.value)}
                disabled={submitting || activePolicies.length === 0}
                required
              />
            </FormField>
          </div>

          <FormField
            id="reason"
            label="Reason / remarks"
            hint={`${reason.length} / 255 characters`}
          >
            <textarea
              id="reason"
              className={formFieldStyles.textarea}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              maxLength={255}
              rows={3}
              placeholder="Optional note for your reviewer"
              disabled={submitting || activePolicies.length === 0}
            />
          </FormField>
        </form>
      </RecordDrawer>

      {/* Cancel confirmation dialog */}
      <ConfirmDialog
        open={cancelTarget !== null}
        title="Cancel leave request?"
        description={
          cancelTarget
            ? `This will cancel your pending leave request for ${formatDateOnly(cancelTarget.startDate)} – ${formatDateOnly(cancelTarget.endDate)} (${cancelTarget.requestedDays} days).`
            : ""
        }
        confirmLabel="Cancel request"
        cancelLabel="Keep request"
        destructive
        busy={cancelling}
        onConfirm={() => void confirmCancelRequest()}
        onCancel={() => {
          if (!cancelling) setCancelTarget(null);
        }}
      />
    </div>
  );
}

function extractMessage(err: unknown): string {
  if (err instanceof Error && err.message) {
    return err.message;
  }
  return "An unexpected error occurred.";
}
