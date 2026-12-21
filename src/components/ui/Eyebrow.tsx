import type { ReactNode } from "react";
import styles from "./Eyebrow.module.css";

export interface EyebrowProps {
  children: ReactNode;
  className?: string;
}

export function Eyebrow({ children, className }: EyebrowProps) {
  const combinedClassName = className
    ? `${styles.eyebrow} ${className}`
    : styles.eyebrow;

  return <div className={combinedClassName}>{children}</div>;
}
