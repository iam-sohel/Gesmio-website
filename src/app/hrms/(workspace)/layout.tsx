import type { ReactNode } from "react";
import HrmsShell from "@/components/hrms/HrmsShell";

export const dynamic = "force-dynamic";

export default function HrmsWorkspaceLayout({
  children,
}: {
  children: ReactNode;
}) {
  return <HrmsShell>{children}</HrmsShell>;
}
