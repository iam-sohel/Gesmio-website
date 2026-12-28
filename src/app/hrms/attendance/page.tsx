import type { Metadata } from "next";
import HrmsShell from "@/components/hrms/HrmsShell";

export const metadata: Metadata = {
  title: "Attendance — HRMS Workspace",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default function AttendancePage() {
  return (
    <HrmsShell>
      <section className="comingSoon">
        <h2>Attendance</h2>
        <p>
          Attendance check-in/check-out, history, and adjustment requests will
          be available in the next release phase.
        </p>
      </section>
    </HrmsShell>
  );
}
