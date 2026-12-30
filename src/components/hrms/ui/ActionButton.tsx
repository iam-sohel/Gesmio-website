"use client";

import type { ComponentPropsWithRef, ReactNode } from "react";
import styles from "./ActionButton.module.css";

export type ActionButtonVariant = "primary" | "secondary" | "ghost" | "danger";
export type ActionButtonSize = "sm" | "md" | "lg";

export interface ActionButtonProps extends ComponentPropsWithRef<"button"> {
  variant?: ActionButtonVariant;
  size?: ActionButtonSize;
  fullWidth?: boolean;
  children: ReactNode;
}

export function ActionButton({
  variant = "secondary",
  size = "md",
  fullWidth = false,
  className,
  type = "button",
  children,
  ...rest
}: ActionButtonProps) {
  const classes = [
    styles.button,
    styles[variant],
    size === "sm" ? styles.sm : size === "lg" ? styles.lg : "",
    fullWidth ? styles.fullWidth : "",
    className ?? "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <button type={type} className={classes} {...rest}>
      {children}
    </button>
  );
}
