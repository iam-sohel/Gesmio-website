"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import styles from "./SignOutButton.module.css";

export function SignOutButton() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function signOut() {
    setBusy(true);
    setError(null);
    try {
      const response = await fetch("/api/hrms/auth/logout", { method: "POST" });
      if (!response.ok) {
        let message = "Unable to sign out. Please try again.";
        try {
          const payload = (await response.json()) as { message?: unknown };
          if (typeof payload.message === "string" && payload.message.trim()) {
            message = payload.message.trim();
          }
        } catch {
          // Keep default error message when response body is unreadable.
        }
        setError(message);
        return;
      }
      router.replace("/hrms/login");
      router.refresh();
    } catch {
      setError("Unable to reach the server to sign out. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className={styles.wrap}>
      <button
        className={styles.button}
        type="button"
        onClick={signOut}
        disabled={busy}
      >
        {busy ? "Signing out…" : "Sign out"}
      </button>
      {error ? (
        <p className={styles.error} role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}
