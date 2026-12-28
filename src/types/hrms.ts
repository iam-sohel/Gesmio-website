/**
 * GESMIO HRMS — Shared TypeScript types
 *
 * All types are derived strictly from the backend API contracts
 * (Gesmio-Backend, read-only reference). No fields are invented.
 */

export interface HrmsProfile {
  userId: string;
  email: string;
  roles: string[];
  permissions: string[];
  employeeId: string | null;
  employeeCode: string | null;
  departmentId: string | null;
}

/** LeavePolicy — GET /api/v1/leave/leave-policies */
export interface LeavePolicy {
  id: string;
  code: string;
  name: string;
  annualEntitlement: string;
  isPaid: boolean;
  isActive: boolean;
}

/** LeaveRequest — GET/POST /api/v1/me/leave-requests */
export interface LeaveRequest {
  id: string;
  employeeId: string;
  leavePolicyId: string;
  startDate: string;
  endDate: string;
  requestedDays: string;
  reason: string | null;
  status: "PENDING" | "APPROVED" | "REJECTED";
  submittedAt: string;
}

/** LeaveBalance — GET /api/v1/me/leave-balances */
export interface LeaveBalance {
  id: string;
  employeeId: string;
  leavePolicyId: string;
  leaveYear: number;
  openingBalance: string;
  accruedDays: string;
  usedDays: string;
  availableDays: string;
}

/** Paginated response — common.crud.PageResponse */
export interface PageResponse<T> {
  content: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
}

/** AttendanceRecord — GET /api/v1/me/attendance */
export interface AttendanceRecord {
  id: string;
  employeeId: string;
  attendanceDate: string;
  workMode: string;
  checkInAt: string | null;
  checkOutAt: string | null;
  totalWorkMinutes: number | null;
  status: string;
  createdAt: string;
  updatedAt: string;
}

/** AttendanceAdjustment — POST /api/v1/me/attendance/adjustments */
export interface AttendanceAdjustment {
  id: string;
  attendanceRecordId: string;
  requestedBy: string | null;
  reviewedBy: string | null;
  reason: string | null;
  oldCheckInAt: string | null;
  newCheckInAt: string | null;
  oldCheckOutAt: string | null;
  newCheckOutAt: string | null;
  status: string;
  createdAt: string;
}

/** Task — GET /api/v1/me/tasks */
export interface Task {
  id: string;
  projectId: string;
  milestoneId: string | null;
  title: string;
  description: string | null;
  status: string;
  priority: string;
  startDate: string | null;
  dueDate: string | null;
  createdBy: string | null;
  createdAt: string;
  updatedAt: string;
}

/** Project — GET /api/v1/me/projects */
export interface Project {
  id: string;
  productId: string | null;
  code: string;
  name: string;
  description: string | null;
  status: string;
  ownerEmployeeId: string | null;
  createdBy: string | null;
  startDate: string | null;
  endDate: string | null;
  createdAt: string;
  updatedAt: string;
}

/** SupportTicket — GET/POST /api/v1/me/support-tickets */
export interface SupportTicket {
  id: string;
  ticketNumber: string;
  requesterEmployeeId: string;
  categoryId: string | null;
  assignedToUserId: string | null;
  subject: string;
  description: string | null;
  priority: string;
  status: string;
  createdAt: string;
  resolvedAt: string | null;
}

/** SupportTicketComment — GET/POST /api/v1/me/support-tickets/{id}/comments */
export interface SupportTicketComment {
  id: string;
  ticketId: string;
  authorUserId: string | null;
  comment: string;
  isInternal: boolean;
  createdAt: string;
}

/** Notification — GET /api/v1/me/notifications */
export interface Notification {
  id: string;
  recipientUserId: string;
  notificationType: string | null;
  title: string;
  message: string | null;
  referenceType: string | null;
  referenceId: string | null;
  readAt: string | null;
  createdAt: string;
}

/** Request bodies (kept minimal, mirror backend DTOs) */

export interface ApplyLeaveRequest {
  leavePolicyId: string;
  startDate: string;
  endDate: string;
  requestedDays?: string;
  reason?: string;
}

export interface CheckInRequest {
  workMode?: string;
}

export interface AdjustmentRequest {
  attendanceRecordId: string;
  reason: string;
  newCheckInAt?: string;
  newCheckOutAt?: string;
}

export interface StatusRequest {
  status: string;
}

export interface CreateTicketRequest {
  categoryId: string | null;
  subject: string;
  description?: string;
  priority?: string;
}

export interface CommentRequest {
  comment: string;
}
