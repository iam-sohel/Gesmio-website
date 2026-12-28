import type { Metadata } from "next";
import HrmsShell from "@/components/hrms/HrmsShell";

export const metadata: Metadata = {
  title: "Leave Management — HRMS Workspace",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default function LeavePage() {
  return (
    <HrmsShell>
      <section className="comingSoon">
        <h2>Leave Management</h2>
        <p>
          Leave balances, leave requests, and request history will be available
          in the next release phase.
        </p>
      </section>
    </HrmsShell>
  );
}
