import type { Metadata } from "next";
import HrmsShell from "@/components/hrms/HrmsShell";

export const metadata: Metadata = {
  title: "Notifications — HRMS Workspace",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default function NotificationsPage() {
  return (
    <HrmsShell>
      <section className="comingSoon">
        <h2>Notifications</h2>
        <p>
          Employee notifications and mark-as-read functionality will be
          available in the next release phase.
        </p>
      </section>
    </HrmsShell>
  );
}
