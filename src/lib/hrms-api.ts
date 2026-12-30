/**
 * GESMIO HRMS — Server-side API client
 *
 * All protected backend requests happen server-side through secure
 * frontend API routes (BFF). The JWT lives only in an HttpOnly cookie
 * and is never exposed to browser JavaScript.
 *
 * Follows the existing BFF pattern from `src/app/api/hrms/auth/*`:
 *   - Origin/CSRF protection on BFF routes
 *   - HttpOnly cookie token, forwarded as Bearer Authorization
 *   - cache: "no-store" for authenticated requests
 */

import { cookies } from "next/headers";

import type {
  AdjustmentRequest,
  ApplyLeaveRequest,
  AttendanceAdjustment,
  AttendanceRecord,
  CheckInRequest,
  CommentRequest,
  CreateTicketRequest,
  HrmsProfile,
  LeaveBalance,
  LeavePolicy,
  LeaveRequest,
  Notification,
  PageResponse,
  SupportTicket,
  SupportTicketComment,
  Project,
  Task,
} from "@/types/hrms";

const COOKIE = "gesmio_hrms_session";

async function getToken(): Promise<string | null> {
  try {
    return (await cookies()).get(COOKIE)?.value ?? null;
  } catch {
    return null;
  }
}

export interface HrmsApiError extends Error {
  status: number;
}

/**
 * Call an HRMS BFF route server-side, forwarding the session token.
 * `path` must be a relative path under the frontend's /api/hrms/ prefix,
 * e.g. "/me/leave-requests" → calls "/api/hrms/me/leave-requests".
 */
export async function hrmsFetch<T>(
  path: string,
  options: { method?: string; body?: unknown } = {}
): Promise<{ data: T; status: number } | { error: HrmsApiError }> {
  const token = await getToken();
  const { method = "GET", body } = options;

  const headers: HeadersInit = { Accept: "application/json" };
  if (body !== undefined) {
    headers["Content-Type"] = "application/json";
  }
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  let response: Response;
  try {
    response = await fetch(`/api/hrms${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      cache: "no-store",
      signal: AbortSignal.timeout(12_000),
    });
  } catch {
    return {
      error: Object.assign(new Error("HRMS service is temporarily unavailable."), {
        status: 502,
      }),
    };
  }

  if (!response.ok) {
    const err: HrmsApiError = Object.assign(
      new Error(`HRMS request failed with status ${response.status}`),
      { status: response.status }
    );
    return { error: err };
  }

  const data = (await response.json()) as T;
  return { data, status: response.status };
}

/**
 * Convenience wrappers for the self-service BFF routes.
 * Each returns { data } on success or { error } on failure.
 */

export async function getProfile(): Promise<
  | { data: { user: HrmsProfile } }
  | { error: HrmsApiError }
> {
  return hrmsFetch<{ user: HrmsProfile }>("/auth/me");
}

export async function getLeaveRequests(): Promise<
  | { data: PageResponse<LeaveRequest> }
  | { error: HrmsApiError }
> {
  return hrmsFetch<PageResponse<LeaveRequest>>("/me/leave-requests");
}

export async function applyLeave(body: ApplyLeaveRequest): Promise<
  | { data: LeaveRequest }
  | { error: HrmsApiError }
> {
  return hrmsFetch<LeaveRequest>("/me/leave-requests", {
    method: "POST",
    body,
  });
}

export async function cancelLeave(id: string): Promise<
  | { data: LeaveRequest }
  | { error: HrmsApiError }
> {
  return hrmsFetch<LeaveRequest>(`/me/leave-requests/${encodeURIComponent(id)}/cancel`, {
    method: "POST",
  });
}

export async function getLeaveBalances(year?: number): Promise<
  | { data: LeaveBalance[] }
  | { error: HrmsApiError }
> {
  const qs = year !== undefined ? `?year=${year}` : "";
  return hrmsFetch<LeaveBalance[]>(`/me/leave-balances${qs}`);
}

export async function getLeavePolicies(): Promise<
  | { data: LeavePolicy[] }
  | { error: HrmsApiError }
> {
  return hrmsFetch<LeavePolicy[]>("/leave/leave-policies");
}

export async function attendanceCheckIn(body?: CheckInRequest): Promise<
  | { data: AttendanceRecord }
  | { error: HrmsApiError }
> {
  return hrmsFetch<AttendanceRecord>("/me/attendance/check-in", {
    method: "POST",
    body: body ?? {},
  });
}

export async function attendanceCheckOut(): Promise<
  | { data: AttendanceRecord }
  | { error: HrmsApiError }
> {
  return hrmsFetch<AttendanceRecord>("/me/attendance/check-out", {
    method: "POST",
  });
}

export async function getAttendance(from?: string, to?: string): Promise<
  | { data: PageResponse<AttendanceRecord> }
  | { error: HrmsApiError }
> {
  const qs = new URLSearchParams();
  if (from) qs.set("from", from);
  if (to) qs.set("to", to);
  return hrmsFetch<PageResponse<AttendanceRecord>>(`/me/attendance${qs.toString() ? "?" + qs.toString() : ""}`);
}

export async function requestAttendanceAdjustment(body: AdjustmentRequest): Promise<
  | { data: AttendanceAdjustment }
  | { error: HrmsApiError }
> {
  return hrmsFetch<AttendanceAdjustment>("/me/attendance/adjustments", {
    method: "POST",
    body,
  });
}

export async function getMyTasks(): Promise<
  | { data: Task[] }
  | { error: HrmsApiError }
> {
  return hrmsFetch<Task[]>("/me/tasks");
}

export async function getMyProjects(): Promise<
  | { data: Project[] }
  | { error: HrmsApiError }
> {
  return hrmsFetch<Project[]>("/me/projects");
}

export async function updateTaskStatus(id: string, status: string): Promise<
  | { data: Task }
  | { error: HrmsApiError }
> {
  return hrmsFetch<Task>(`/me/tasks/${encodeURIComponent(id)}/status`, {
    method: "POST",
    body: { status },
  });
}

export async function getSupportTickets(): Promise<
  | { data: PageResponse<SupportTicket> }
  | { error: HrmsApiError }
> {
  return hrmsFetch<PageResponse<SupportTicket>>("/me/support-tickets");
}

export async function createSupportTicket(body: CreateTicketRequest): Promise<
  | { data: SupportTicket }
  | { error: HrmsApiError }
> {
  return hrmsFetch<SupportTicket>("/me/support-tickets", {
    method: "POST",
    body,
  });
}

export async function getTicketComments(ticketId: string): Promise<
  | { data: SupportTicketComment[] }
  | { error: HrmsApiError }
> {
  return hrmsFetch<SupportTicketComment[]>(
    `/me/support-tickets/${encodeURIComponent(ticketId)}/comments`
  );
}

export async function addTicketComment(ticketId: string, body: CommentRequest): Promise<
  | { data: SupportTicketComment }
  | { error: HrmsApiError }
> {
  return hrmsFetch<SupportTicketComment>(
    `/me/support-tickets/${encodeURIComponent(ticketId)}/comments`,
    { method: "POST", body }
  );
}

export async function getNotifications(): Promise<
  | { data: PageResponse<Notification> }
  | { error: HrmsApiError }
> {
  return hrmsFetch<PageResponse<Notification>>("/me/notifications");
}

export async function getUnreadCount(): Promise<
  | { data: { unread: number } }
  | { error: HrmsApiError }
> {
  return hrmsFetch<{ unread: number }>("/me/notifications/unread-count");
}

export async function markNotificationRead(id: string): Promise<
  | { data: Notification }
  | { error: HrmsApiError }
> {
  return hrmsFetch<Notification>(`/me/notifications/${encodeURIComponent(id)}/read`, {
    method: "POST",
  });
}

export async function markAllNotificationsRead(): Promise<
  | { data: { updated: number } }
  | { error: HrmsApiError }
> {
  return hrmsFetch<{ updated: number }>("/me/notifications/read-all", {
    method: "POST",
  });
}
