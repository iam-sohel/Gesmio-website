import type { Metadata } from "next";
import HrmsShell from "@/components/hrms/HrmsShell";

export const metadata: Metadata = {
  title: "Tasks & Projects — HRMS Workspace",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default function TasksPage() {
  return (
    <HrmsShell>
      <section className="comingSoon">
        <h2>Tasks & Projects</h2>
        <p>
          Assigned tasks, project details, and task status updates will be
          available in the next release phase.
        </p>
      </section>
    </HrmsShell>
  );
}
