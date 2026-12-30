"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { SignOutButton } from "@/components/hrms/SignOutButton";
import type { HrmsProfile } from "@/types/hrms";
import {
  HRMS_NAV_GROUPS,
  isNavItemActive,
  type HrmsNavItem,
} from "./hrms-nav-config";
import styles from "./HrmsNav.module.css";

function NavIcon({ icon }: { icon: HrmsNavItem["icon"] }) {
  switch (icon) {
    case "overview":
      return (
        <svg className={styles.navIcon} viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <rect x="2" y="2" width="5" height="5" rx="1" />
          <rect x="9" y="2" width="5" height="5" rx="1" />
          <rect x="2" y="9" width="5" height="5" rx="1" />
          <rect x="9" y="9" width="5" height="5" rx="1" />
        </svg>
      );
    case "notifications":
      return (
        <svg className={styles.navIcon} viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M8 2a4 4 0 0 0-4 4v2.6L2.7 11h10.6L12 8.6V6a4 4 0 0 0-4-4Z" />
          <path d="M6.5 13a1.5 1.5 0 0 0 3 0" />
        </svg>
      );
    case "attendance":
      return (
        <svg className={styles.navIcon} viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <circle cx="8" cy="8" r="5.5" />
          <path d="M8 5v3l2 1.5" />
        </svg>
      );
    case "leave":
      return (
        <svg className={styles.navIcon} viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <rect x="2.5" y="3" width="11" height="10.5" rx="1" />
          <path d="M5.5 2v2M10.5 2v2M2.5 6.5h11" />
        </svg>
      );
    case "tasks":
      return (
        <svg className={styles.navIcon} viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M2.5 4.5l1.5 1.5L6.5 3.5M8.5 5h5M2.5 9.5l1.5 1.5 2.5-2.5M8.5 10h5" />
        </svg>
      );
    case "projects":
      return (
        <svg className={styles.navIcon} viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M2 4a1 1 0 0 1 1-1h3.2l1.3 1.5H13a1 1 0 0 1 1 1V12a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V4Z" />
        </svg>
      );
    case "support":
      return (
        <svg className={styles.navIcon} viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M3 4a1.5 1.5 0 0 1 1.5-1.5h7A1.5 1.5 0 0 1 13 4v5.5a1.5 1.5 0 0 1-1.5 1.5H6l-3 2.5V4Z" />
        </svg>
      );
  }
}

export function HrmsNav({
  profile,
  unreadCount,
  open,
  onClose,
}: {
  profile: HrmsProfile;
  unreadCount: number | null;
  open: boolean;
  onClose: () => void;
}) {
  const pathname = usePathname();
  const roleLabel = profile.roles.length
    ? profile.roles.join(", ")
    : "No role assigned";

  return (
    <aside
      id="hrms-sidebar"
      className={`${styles.sidebar} ${open ? styles.sidebarOpen : ""}`}
      aria-label="HRMS navigation"
    >
      <div className={styles.brandRow}>
        <Link href="/hrms" className={styles.brandLink} aria-label="Gesmio HRMS home">
          <span>
            GESMIO<span className={styles.brandDot}>.</span>
          </span>
          <span className={styles.brandTag}>HRMS</span>
        </Link>
        <button
          type="button"
          className={styles.closeButton}
          onClick={onClose}
          aria-label="Close navigation menu"
        >
          <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
            <path d="M4 4l8 8M12 4l-8 8" />
          </svg>
        </button>
      </div>

      <nav className={styles.nav} aria-label="HRMS modules">
        {HRMS_NAV_GROUPS.map((group) => (
          <div key={group.label} className={styles.group}>
            <p className={styles.groupLabel}>{group.label}</p>
            {group.items.map((item) => {
              const active = isNavItemActive(pathname, item.href);
              const showUnread =
                item.icon === "notifications" &&
                unreadCount !== null &&
                unreadCount > 0;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`${styles.navItem} ${active ? styles.navItemActive : ""}`}
                  aria-current={active ? "page" : undefined}
                  onClick={onClose}
                >
                  <NavIcon icon={item.icon} />
                  <span className={styles.navLabel}>{item.label}</span>
                  {showUnread ? (
                    <span
                      className={styles.countPill}
                      aria-label={`${unreadCount} unread notifications`}
                    >
                      {unreadCount > 99 ? "99+" : unreadCount}
                    </span>
                  ) : null}
                </Link>
              );
            })}
          </div>
        ))}
      </nav>

      <div className={styles.footer}>
        <div className={styles.account}>
          <p className={styles.accountEmail} title={profile.email}>
            {profile.email}
          </p>
          <p className={styles.accountMeta} title={roleLabel}>
            {roleLabel}
            {profile.employeeCode ? ` · ${profile.employeeCode}` : ""}
          </p>
        </div>
        <div className={styles.footerActions}>
          <SignOutButton />
          <Link href="/" className={styles.siteLink}>
            ← Back to Gesmio.com
          </Link>
        </div>
      </div>
    </aside>
  );
}
