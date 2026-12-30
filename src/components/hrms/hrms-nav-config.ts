import type { Route } from "next";

export interface HrmsNavItem {
  href: Route;
  label: string;
  section: string;
  icon:
    | "overview"
    | "notifications"
    | "attendance"
    | "leave"
    | "tasks"
    | "projects"
    | "support";
}

export interface HrmsNavGroup {
  label: string;
  items: readonly HrmsNavItem[];
}

export const HRMS_NAV_GROUPS: readonly HrmsNavGroup[] = [
  {
    label: "Workspace",
    items: [
      {
        href: "/hrms",
        label: "Overview",
        section: "Workspace",
        icon: "overview",
      },
      {
        href: "/hrms/notifications",
        label: "Notifications",
        section: "Workspace",
        icon: "notifications",
      },
    ],
  },
  {
    label: "Time & People",
    items: [
      {
        href: "/hrms/attendance",
        label: "Attendance",
        section: "Time & People",
        icon: "attendance",
      },
      {
        href: "/hrms/leave",
        label: "Leave Management",
        section: "Time & People",
        icon: "leave",
      },
    ],
  },
  {
    label: "Work & Delivery",
    items: [
      {
        href: "/hrms/tasks",
        label: "Tasks",
        section: "Work & Delivery",
        icon: "tasks",
      },
      {
        href: "/hrms/projects",
        label: "Projects",
        section: "Work & Delivery",
        icon: "projects",
      },
    ],
  },
  {
    label: "Helpdesk",
    items: [
      {
        href: "/hrms/support",
        label: "Support Tickets",
        section: "Helpdesk",
        icon: "support",
      },
    ],
  },
];

export function isNavItemActive(pathname: string, href: string): boolean {
  if (href === "/hrms") return pathname === "/hrms";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function resolveRouteContext(pathname: string): {
  section: string;
  title: string;
} {
  for (const group of HRMS_NAV_GROUPS) {
    for (const item of group.items) {
      if (isNavItemActive(pathname, item.href)) {
        return { section: item.section, title: item.label };
      }
    }
  }
  return { section: "Workspace", title: "Employee Portal" };
}
