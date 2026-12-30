"use client";

import { useCallback, useEffect, useState, type ReactNode } from "react";
import type { HrmsProfile } from "@/types/hrms";
import { HrmsNav } from "./HrmsNav";
import { HrmsTopbar } from "./HrmsTopbar";
import { HrmsWorkspaceProvider } from "./HrmsWorkspaceContext";
import styles from "./HrmsShell.module.css";

export const HRMS_NOTIFICATIONS_EVENT = "gesmio:hrms-notifications-updated";

export function HrmsFrame({
  profile,
  children,
}: {
  profile: HrmsProfile;
  children: ReactNode;
}) {
  const [navOpen, setNavOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState<number | null>(null);

  const refreshUnreadCount = useCallback(async () => {
    try {
      const response = await fetch("/api/hrms/me/notifications/unread-count", {
        method: "GET",
        headers: { Accept: "application/json" },
        cache: "no-store",
      });
      if (!response.ok) return;
      const data = (await response.json()) as { unread?: unknown };
      if (typeof data.unread === "number" && Number.isFinite(data.unread)) {
        setUnreadCount(Math.max(0, data.unread));
      }
    } catch {
      // Quietly degrade — never block shell navigation for badge counts.
    }
  }, []);

  useEffect(() => {
    let active = true;

    async function loadInitialUnread() {
      try {
        const response = await fetch("/api/hrms/me/notifications/unread-count", {
          method: "GET",
          headers: { Accept: "application/json" },
          cache: "no-store",
        });
        if (!active || !response.ok) return;
        const data = (await response.json()) as { unread?: unknown };
        if (
          active &&
          typeof data.unread === "number" &&
          Number.isFinite(data.unread)
        ) {
          setUnreadCount(Math.max(0, data.unread));
        }
      } catch {
        // Quietly degrade — never block shell navigation for badge counts.
      }
    }

    void loadInitialUnread();

    const handleUpdate = () => {
      void refreshUnreadCount();
    };
    window.addEventListener(HRMS_NOTIFICATIONS_EVENT, handleUpdate);
    return () => {
      active = false;
      window.removeEventListener(HRMS_NOTIFICATIONS_EVENT, handleUpdate);
    };
  }, [refreshUnreadCount]);

  useEffect(() => {
    if (!navOpen) return;
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setNavOpen(false);
      }
    }
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [navOpen]);

  return (
    <HrmsWorkspaceProvider
      value={{ profile, unreadCount, setUnreadCount, refreshUnreadCount }}
    >
      <div className={styles.shell}>
        <HrmsNav
          profile={profile}
          unreadCount={unreadCount}
          open={navOpen}
          onClose={() => setNavOpen(false)}
        />
        {navOpen ? (
          <div
            className={styles.backdrop}
            onClick={() => setNavOpen(false)}
            aria-hidden="true"
          />
        ) : null}
        <div className={styles.body}>
          <HrmsTopbar
            profile={profile}
            unreadCount={unreadCount}
            navOpen={navOpen}
            onOpenNav={() => setNavOpen(true)}
          />
          <main className={styles.content} id="main-content">
            <div className={styles.container}>{children}</div>
          </main>
        </div>
      </div>
    </HrmsWorkspaceProvider>
  );
}
