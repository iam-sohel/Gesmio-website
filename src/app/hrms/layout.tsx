import type { Viewport } from "next";
import type { ReactNode } from "react";
import { hrmsViewport } from "@/lib/metadata";
import "@/components/hrms/hrms-tokens.css";

export const viewport: Viewport = hrmsViewport;

export default function HrmsRootLayout({
  children,
}: {
  children: ReactNode;
}) {
  return <div className="hrms-root">{children}</div>;
}
