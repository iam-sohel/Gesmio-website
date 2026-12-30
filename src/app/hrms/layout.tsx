import type { ReactNode } from "react";
import "@/components/hrms/hrms-tokens.css";

export default function HrmsRootLayout({
  children,
}: {
  children: ReactNode;
}) {
  return <div className="hrms-root">{children}</div>;
}
