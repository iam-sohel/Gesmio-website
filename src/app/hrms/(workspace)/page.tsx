import type { Metadata } from "next";
import { DashboardWorkspace } from "@/components/hrms/DashboardWorkspace";
import { ErrorState } from "@/components/hrms/ui";
import { getProfileServer } from "@/lib/hrms-server-api";

export const metadata: Metadata = {
  title: "Overview — HRMS",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function DashboardPage(): Promise<React.ReactNode> {
  const profileResult = await getProfileServer();
  if ("error" in profileResult) {
    return (
      <ErrorState
        title="Unable to load workspace"
        message={
          profileResult.error.status >= 500
            ? "HRMS service is temporarily unavailable."
            : "Please try again or contact your administrator."
        }
      />
    );
  }

  return <DashboardWorkspace profile={profileResult.data} />;
}
