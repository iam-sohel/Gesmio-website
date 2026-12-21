import type { ReactNode } from "react";
import styles from "./Container.module.css";

type ContainerElement = "div" | "section" | "header" | "footer" | "main";

export interface ContainerProps {
  as?: ContainerElement;
  id?: string;
  className?: string;
  children: ReactNode;
}

export function Container({
  as: Component = "div",
  id,
  className,
  children,
}: ContainerProps) {
  const combinedClassName = className
    ? `${styles.container} ${className}`
    : styles.container;

  return (
    <Component id={id} className={combinedClassName}>
      {children}
    </Component>
  );
}
