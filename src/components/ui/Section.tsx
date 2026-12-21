import type { ReactNode } from "react";
import type { SectionId } from "@/types/homepage";
import styles from "./Section.module.css";

export interface SectionProps {
  id?: SectionId;
  ariaLabelledBy?: string;
  className?: string;
  children: ReactNode;
}

export function Section({
  id,
  ariaLabelledBy,
  className,
  children,
}: SectionProps) {
  const combinedClassName = className
    ? `${styles.section} ${className}`
    : styles.section;

  return (
    <section
      id={id}
      aria-labelledby={ariaLabelledBy}
      className={combinedClassName}
    >
      {children}
    </section>
  );
}
