"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import Link from "next/link";
import { SignOutButton } from "@/components/hrms/SignOutButton";
import { getProfileServer } from "@/lib/hrms-server-api";
import type { HrmsProfile } from "@/types/hrms";
import styles from "./HrmsShell.module.css";

interface HrmsShellProps {
  children: React.ReactNode;
}

const NAV_ITEMS = [
  { href: "/hrms", label: "Dashboard" },
  { href: "/hrms/leave", label: "Leave Management" },
  { href: "/hrms/attendance", label: "Attendance" },
  { href: "/hrms/tasks", label: "Tasks & Projects" },
  { href: "/hrms/support", label: "Support Tickets" },
  { href: "/hrms/notifications", label: "Notifications" },
] as const;

async function loadProfile(): Promise<HrmsProfile> {
  const token = (await cookies()).get("gesmio_hrms_session")?.value;
  const base = process.env.GESMIO_API_BASE_URL?.trim().replace(/\/+$/, "");
  if (!token || !base) {
    redirect("/hrms/login");
  }

  const result = await getProfileServer();
  if ("error" in result) {
    // 401 means the session is expired; redirect to login.
    // 403 means authenticated but not authorized — keep the session,
    // surface the error to the UI instead of destroying the session.
    if (result.error.status === 401) {
      redirect("/hrms/login");
    }
    throw new Error(result.error.message ?? "Unable to load your profile.");
  }
  return result.data;
}

export default async function HrmsShell({
  children,
}: HrmsShellProps): Promise<React.ReactNode> {
  const profile: HrmsProfile = await loadProfile();

  return (
    <div className={styles.shell}>
      <aside className={styles.sidebar} aria-label="HRMS navigation">
        <div className={styles.brand}>
          <Link href="/" className={styles.brandLink} aria-label="Gesmio home">
            GESMIO<span>.</span>
          </Link>
        </div>
        <div className={styles.profileCard}>
          <p className={styles.profileEmail}>{profile.email}</p>
          <p className={styles.profileRole}>
            {profile.roles.length ? profile.roles.join(", ") : "No role assigned"}
          </p>
          {profile.employeeCode && (
            <p className={styles.profileCode}>Employee code: {profile.employeeCode}</p>
          )}
        </div>
        <nav className={styles.nav} aria-label="HRMS modules">
          {NAV_ITEMS.map((item) => {
            const isActive = item.href === "/hrms";
            return (
              <a
                key={item.href}
                href={item.href}
                className={styles.navItem}
                aria-current={isActive ? "page" : undefined}
              >
                {item.label}
              </a>
            );
          })}
        </nav>
        <div className={styles.signOut}>
          <SignOutButton />
        </div>
      </aside>
      <div className={styles.body}>
        <header className={styles.header}>
          <h2 className={styles.headerTitle}>Employee Self-Service</h2>
        </header>
        <main className={styles.content} id="main-content">
          {children}
        </main>
      </div>
    </div>
  );
}

export type { HrmsProfile };
