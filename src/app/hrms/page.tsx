import type { Metadata } from "next";
import { cookies } from "next/headers";
import Link from "next/link";
import { redirect } from "next/navigation";
import { SignOutButton } from "@/components/hrms/SignOutButton";
import styles from "./workspace.module.css";

export const metadata: Metadata = { title: "HRMS Workspace", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

interface Profile {
  userId: string; email: string; roles: string[]; permissions: string[];
  employeeId: string | null; employeeCode: string | null; departmentId: string | null;
}

export default async function HrmsWorkspacePage() {
  const token = (await cookies()).get("gesmio_hrms_session")?.value;
  const base = process.env.GESMIO_API_BASE_URL?.trim().replace(/\/+$/, "");
  if (!token || !base) redirect("/hrms/login");

  let response: Response;
  try {
    response = await fetch(`${base}/api/v1/auth/me`, {
      headers: { Authorization: `Bearer ${token}` }, cache: "no-store",
      signal: AbortSignal.timeout(12_000),
    });
  } catch {
    throw new Error("The HRMS service is unavailable. Please try again shortly.");
  }
  if (response.status === 401 || response.status === 403) redirect("/hrms/login");
  if (!response.ok) throw new Error("Unable to load your HRMS profile.");
  const profile = (await response.json()) as Profile;

  return (
    <main id="main-content" className={styles.page}>
      <header className={styles.header}>
        <Link className={styles.brand} href="/">GESMIO<span>.</span></Link>
        <SignOutButton />
      </header>
      <section className={styles.content}>
        <p className={styles.eyebrow}>GESMIO PEOPLE</p>
        <h1>Your workspace.</h1>
        <p className={styles.subtitle}>
          You are signed in. Available HRMS modules will be presented according to your
          account permissions as each frontend module is integrated.
        </p>
        <section className={styles.account} aria-labelledby="account-heading">
          <div>
            <p className={styles.label}>SIGNED-IN ACCOUNT</p>
            <h2 id="account-heading">{profile.email}</h2>
            <p className={styles.muted}>User ID: {profile.userId}</p>
          </div>
          <div className={styles.roles}>
            {profile.roles.length ? [...profile.roles].sort().map(role => <span key={role}>{role}</span>)
              : <span>No role assigned</span>}
          </div>
          <dl className={styles.details}>
            <div><dt>Employee code</dt><dd>{profile.employeeCode ?? "Not linked"}</dd></div>
            <div><dt>Employee profile</dt><dd>{profile.employeeId ? "Linked" : "Not linked"}</dd></div>
            <div><dt>Permissions returned</dt><dd>{profile.permissions.length}</dd></div>
          </dl>
        </section>
        <p className={styles.notice}>No sample employee records or placeholder HR metrics are shown.</p>
      </section>
    </main>
  );
}
