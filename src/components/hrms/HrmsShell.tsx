import { cookies } from "next/headers";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getProfileServer } from "@/lib/hrms-server-api";
import type { HrmsProfile } from "@/types/hrms";
import { HrmsFrame } from "./HrmsFrame";
import styles from "./HrmsShell.module.css";

interface HrmsShellProps {
  children: React.ReactNode;
}

export default async function HrmsShell({
  children,
}: HrmsShellProps): Promise<React.ReactNode> {
  const token = (await cookies()).get("gesmio_hrms_session")?.value;
  const base = process.env.GESMIO_API_BASE_URL?.trim().replace(/\/+$/, "");
  if (!token || !base) {
    redirect("/hrms/login");
  }

  const result = await getProfileServer();
  if ("error" in result) {
    if (result.error.status === 401) {
      redirect("/hrms/login");
    }

    const isForbidden = result.error.status === 403;
    return (
      <div className={styles.errorShell}>
        <div className={styles.errorPanel} role="alert">
          <span className={styles.errorEyebrow}>GESMIO HRMS</span>
          <h1 className={styles.errorTitle}>
            {isForbidden ? "Access denied" : "HRMS service unavailable"}
          </h1>
          <p className={styles.errorMessage}>
            {isForbidden
              ? "Your account is signed in, but does not have access to this workspace. Contact your administrator if this is unexpected."
              : "Unable to reach the HRMS profile service right now. Please try again shortly."}
          </p>
          <div className={styles.errorActions}>
            <Link href="/hrms/login" className={styles.errorLink}>
              Return to sign in
            </Link>
            <Link href="/" className={styles.errorLinkSecondary}>
              Back to Gesmio.com
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const profile: HrmsProfile = result.data;
  return <HrmsFrame profile={profile}>{children}</HrmsFrame>;
}

export type { HrmsProfile };
