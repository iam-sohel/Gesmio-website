"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import styles from "./LoginForm.module.css";

export function LoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setBusy(true);
    try {
      const response = await fetch("/api/hrms/auth/login", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const result = (await response.json()) as { message?: string };
      if (!response.ok) { setError(result.message ?? "Unable to sign in."); return; }
      router.replace("/hrms");
      router.refresh();
    } catch {
      setError("Unable to connect. Check your connection and try again.");
    } finally { setBusy(false); }
  }

  return (
    <section className={styles.shell} aria-labelledby="login-title">
      <Link className={styles.brand} href="/" aria-label="Gesmio home">GESMIO<span>.</span></Link>
      <div className={styles.panel}>
        <p className={styles.eyebrow}>PEOPLE & WORKPLACE</p>
        <h1 id="login-title">Welcome back.</h1>
        <p className={styles.intro}>Sign in with your Gesmio work account to continue to your workspace.</p>
        <form className={styles.form} onSubmit={submit}>
          <label htmlFor="email">Work email</label>
          <input id="email" name="email" type="email" autoComplete="username"
            inputMode="email" placeholder="you@gesmio.com" value={email}
            onChange={e => setEmail(e.target.value)} required maxLength={254} disabled={busy} />
          <label htmlFor="password">Password</label>
          <input id="password" name="password" type="password" autoComplete="current-password"
            placeholder="Enter your password" value={password}
            onChange={e => setPassword(e.target.value)} required disabled={busy} />
          {error ? <p className={styles.error} role="alert">{error}</p> : null}
          <button type="submit" disabled={busy}>
            {busy ? "Signing in…" : "Sign in"}<span aria-hidden="true">→</span>
          </button>
        </form>
        <p className={styles.footnote}>Access is managed by your assigned Gesmio account role.</p>
      </div>
      <Link className={styles.backLink} href="/">← Back to Gesmio</Link>
    </section>
  );
}
