import type { Metadata } from "next";
import { LoginForm } from "@/components/hrms/LoginForm";

export const metadata: Metadata = {
  title: "HRMS Sign in",
  robots: { index: false, follow: false },
};

export default function HrmsLoginPage() {
  return <main id="main-content" className="hrms-auth-page"><LoginForm /></main>;
}
