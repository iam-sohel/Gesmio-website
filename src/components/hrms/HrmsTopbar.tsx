"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { HrmsProfile } from "@/types/hrms";
import { resolveRouteContext } from "./hrms-nav-config";
import styles from "./HrmsTopbar.module.css";

export function HrmsTopbar({
  profile,
  unreadCount,
  navOpen,
  onOpenNav,
}: {
  profile: HrmsProfile;
  unreadCount: number | null;
  navOpen: boolean;
  onOpenNav: () => void;
}) {
  const pathname = usePathname();
  const context = resolveRouteContext(pathname);

  return (
    <header className={styles.topbar}>
      <div className={styles.left}>
        <button
          type="button"
          className={styles.menuButton}
          onClick={onOpenNav}
          aria-label="Open navigation menu"
          aria-expanded={navOpen}
          aria-controls="hrms-sidebar"
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 16 16"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            aria-hidden="true"
          >
            <path d="M2.5 4h11M2.5 8h11M2.5 12h11" />
          </svg>
        </button>
        <div className={styles.breadcrumb} aria-label="Current location">
          <span className={styles.section}>{context.section}</span>
          <span className={styles.sep} aria-hidden="true">
            /
          </span>
          <span className={styles.current}>{context.title}</span>
        </div>
      </div>

      <div className={styles.right}>
        <Link
          href="/hrms/notifications"
          className={styles.notifButton}
          aria-label={
            unreadCount !== null && unreadCount > 0
              ? `Notifications (${unreadCount} unread)`
              : "Notifications"
          }
        >
          <svg
            width="14"
            height="14"
            viewBox="0 0 16 16"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M8 2a4 4 0 0 0-4 4v2.6L2.7 11h10.6L12 8.6V6a4 4 0 0 0-4-4Z" />
            <path d="M6.5 13a1.5 1.5 0 0 0 3 0" />
          </svg>
          {unreadCount !== null && unreadCount > 0 ? (
            <span className={styles.notifBadge}>
              {unreadCount > 99 ? "99+" : unreadCount}
            </span>
          ) : null}
        </Link>

        <div className={styles.userSummary} title={profile.email}>
          {profile.employeeCode ? (
            <span className={styles.userCode}>{profile.employeeCode}</span>
          ) : null}
          <span className={styles.userEmail}>{profile.email}</span>
        </div>
      </div>
    </header>
  );
}
