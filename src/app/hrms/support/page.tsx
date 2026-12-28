import type { Metadata } from "next";
import HrmsShell from "@/components/hrms/HrmsShell";

export const metadata: Metadata = {
  title: "Support Tickets — HRMS Workspace",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default function SupportPage() {
  return (
    <HrmsShell>
      <section className="comingSoon">
        <h2>Support Tickets</h2>
        <p>
          Support ticket listing, submission, and replies will be available in
          the next release phase.
        </p>
      </section>
    </HrmsShell>
  );
}
