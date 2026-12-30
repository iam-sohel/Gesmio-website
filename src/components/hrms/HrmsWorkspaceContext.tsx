"use client";

import { createContext, useContext } from "react";
import type { HrmsProfile } from "@/types/hrms";

export interface HrmsWorkspaceContextValue {
  profile: HrmsProfile;
  unreadCount: number | null;
  setUnreadCount: (count: number) => void;
  refreshUnreadCount: () => Promise<void>;
}

const HrmsWorkspaceContext = createContext<HrmsWorkspaceContextValue | null>(
  null,
);

export function HrmsWorkspaceProvider({
  value,
  children,
}: {
  value: HrmsWorkspaceContextValue;
  children: React.ReactNode;
}) {
  return (
    <HrmsWorkspaceContext.Provider value={value}>
      {children}
    </HrmsWorkspaceContext.Provider>
  );
}

export function useHrmsWorkspace(): HrmsWorkspaceContextValue {
  const ctx = useContext(HrmsWorkspaceContext);
  if (!ctx) {
    throw new Error("useHrmsWorkspace must be used inside HrmsShell.");
  }
  return ctx;
}
