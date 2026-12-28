import type { Metadata } from "next";
import HrmsShell from "@/components/hrms/HrmsShell";
import { getProfileServer } from "@/lib/hrms-server-api";
import type { HrmsProfile } from "@/types/hrms";
import styles from "./dashboard.module.css";

export const metadata: Metadata = {
  title: "Dashboard — HRMS Workspace",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

function QuickAction({
  href,
  label,
  description,
}: {
  href: string;
  label: string;
  description: string;
}) {
  return (
    <a href={href} className={styles.quickAction} aria-label={label}>
      <h3>{label}</h3>
      <p>{description}</p>
      <span aria-hidden="true">→</span>
    </a>
  );
}

export default async function DashboardPage(): Promise<React.ReactNode> {
  const profileResult = await getProfileServer();
  if ("error" in profileResult) {
    return (
      <HrmsShell>
        <ErrorState status={profileResult.error.status} />
      </HrmsShell>
    );
  }
  const profile: HrmsProfile = profileResult.data;

  return (
    <HrmsShell>
      <section className={styles.dashboard}>
        <div className={styles.hero}>
          <div>
            <p className={styles.eyebrow}>Welcome back.</p>
            <h1>{profile.email}</h1>
            <p className={styles.subtitle}>
              Here is your employee workspace. Select a module below to get
              started.
            </p>
          </div>
        </div>

        <section className={styles.profileSection} aria-labelledby="profile-heading">
          <h2 id="profile-heading" className={styles.sectionTitle}>
            Your profile
          </h2>
          <dl className={styles.profileGrid}>
            <div>
              <dt>Email</dt>
              <dd>{profile.email}</dd>
            </div>
            <div>
              <dt>User ID</dt>
              <dd>{profile.userId}</dd>
            </div>
            <div>
              <dt>Employee code</dt>
              <dd>{profile.employeeCode ?? "Not linked"}</dd>
            </div>
            <div>
              <dt>Employee profile</dt>
              <dd>{profile.employeeId ? "Linked" : "Not linked"}</dd>
            </div>
            <div>
              <dt>Department ID</dt>
              <dd>{profile.departmentId ?? "Not linked"}</dd>
            </div>
            <div>
              <dt>Roles</dt>
              <dd>
                {profile.roles.length
                  ? profile.roles.join(", ")
                  : "No role assigned"}
              </dd>
            </div>
            <div>
              <dt>Permissions returned</dt>
              <dd>{String(profile.permissions.length)}</dd>
            </div>
          </dl>
        </section>

        <section className={styles.quickActionsSection} aria-labelledby="quick-actions-heading">
          <h2 id="quick-actions-heading" className={styles.sectionTitle}>
            Quick navigation
          </h2>
          <p className={styles.sectionSubtitle}>
            Available HRMS modules. Modules marked &quot;Coming soon&quot; will be
            activated in the next release phase.
          </p>
          <div className={styles.quickActionsGrid}>
            <QuickAction
              href="/hrms/leave"
              label="Leave Management"
              description="View leave balances, request leave, and track request history."
            />
            <QuickAction
              href="/hrms/attendance"
              label="Attendance"
              description="Check in/out, view attendance history, and request adjustments."
            />
            <QuickAction
              href="/hrms/tasks"
              label="Tasks & Projects"
              description="View assigned tasks, project details, and update task status."
            />
            <QuickAction
              href="/hrms/support"
              label="Support Tickets"
              description="Create support tickets, view ticket details, and track replies."
            />
            <QuickAction
              href="/hrms/notifications"
              label="Notifications"
              description="View your notifications and mark items as read."
            />
          </div>
        </section>
      </section>
    </HrmsShell>
  );
}

function ErrorState({ status }: { status: number }) {
  let title: string;
  let message: string;
  if (status === 401 || status === 403) {
    title = "Session expired";
    message = "Please sign in again to continue.";
  } else if (status >= 500) {
    title = "HRMS service unavailable";
    message = "Please try again shortly.";
  } else {
    title = "Unable to load dashboard";
    message = "Please try again or contact support.";
  }

  return (
    <section className={styles.emptyState}>
      <h2>{title}</h2>
      <p>{message}</p>
      <a href="/hrms/login" className={styles.signInLink}>
        Sign in
      </a>
    </section>
  );
}
