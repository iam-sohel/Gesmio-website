"use client";

import type { ReactNode } from "react";
import styles from "./FilterToolbar.module.css";

export function FilterToolbar({
  children,
  resultCount,
  actions,
}: {
  children: ReactNode;
  resultCount?: string;
  actions?: ReactNode;
}) {
  return (
    <div className={styles.toolbar} role="search">
      <div className={styles.controls}>{children}</div>
      {resultCount || actions ? (
        <div className={styles.meta}>
          {resultCount ? <span>{resultCount}</span> : null}
          {actions}
        </div>
      ) : null}
    </div>
  );
}

export function SearchInput({
  value,
  onChange,
  placeholder = "Search…",
  ariaLabel = "Search records",
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  ariaLabel?: string;
}) {
  return (
    <div className={styles.searchWrap}>
      <svg
        className={styles.searchIcon}
        viewBox="0 0 16 16"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <circle cx="7" cy="7" r="4.5" />
        <path d="M10.5 10.5L14 14" />
      </svg>
      <input
        type="search"
        className={styles.searchInput}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        aria-label={ariaLabel}
      />
    </div>
  );
}

export function FilterSelect({
  value,
  onChange,
  ariaLabel,
  options,
}: {
  value: string;
  onChange: (value: string) => void;
  ariaLabel: string;
  options: readonly { value: string; label: string }[];
}) {
  return (
    <select
      className={styles.select}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      aria-label={ariaLabel}
    >
      {options.map((opt) => (
        <option key={opt.value} value={opt.value}>
          {opt.label}
        </option>
      ))}
    </select>
  );
}
