"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import styles from "./LoginForm.module.css";

export function LoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setBusy(true);
    try {
      const response = await fetch("/api/hrms/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const result = (await response.json()) as { message?: string };
      if (!response.ok) {
        setError(result.message ?? "Unable to sign in.");
        return;
      }
      router.replace("/hrms");
      router.refresh();
    } catch {
      setError("Unable to connect. Check your connection and try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className={styles.shell} aria-labelledby="login-title">
      <div className={styles.topbar}>
        <Link className={styles.brand} href="/" aria-label="Gesmio home">
          <span>
            GESMIO<span className={styles.brandDot}>.</span>
          </span>
          <span className={styles.brandTag}>HRMS</span>
        </Link>
        <Link className={styles.backLink} href="/">
          ← Gesmio.com
        </Link>
      </div>

      <div className={styles.panel}>
        <div className={styles.header}>
          <p className={styles.eyebrow}>Employee Self-Service</p>
          <h1 id="login-title" className={styles.title}>
            Sign in to Gesmio HRMS
          </h1>
          <p className={styles.intro}>
            Enter your work email and password to access your workspace.
          </p>
        </div>

        <form className={styles.form} onSubmit={submit}>
          <div className={styles.field}>
            <label htmlFor="email" className={styles.label}>
              Work email
            </label>
            <input
              id="email"
              name="email"
              type="email"
              className={styles.input}
              autoComplete="username"
              inputMode="email"
              placeholder="name@gesmio.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              maxLength={254}
              disabled={busy}
            />
          </div>

          <div className={styles.field}>
            <label htmlFor="password" className={styles.label}>
              Password
            </label>
            <div className={styles.passwordWrap}>
              <input
                id="password"
                name="password"
                type={showPassword ? "text" : "password"}
                className={`${styles.input} ${styles.passwordInput}`}
                autoComplete="current-password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                disabled={busy}
              />
              <button
                type="button"
                className={styles.togglePassword}
                onClick={() => setShowPassword((prev) => !prev)}
                disabled={busy}
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>
          </div>

          {error ? (
            <p className={styles.error} role="alert">
              {error}
            </p>
          ) : null}

          <button type="submit" className={styles.submitButton} disabled={busy}>
            {busy ? "Signing in…" : "Sign in"}
          </button>
        </form>

        <p className={styles.footnote}>
          Access is controlled by your assigned Gesmio account role. Contact
          your administrator if you need access.
        </p>
      </div>

      <footer className={styles.footer}>
        <span>Gesmio People &amp; Workplace</span>
        <span>Authorized access only</span>
      </footer>
    </section>
  );
}
