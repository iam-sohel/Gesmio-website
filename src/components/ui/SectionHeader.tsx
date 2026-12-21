import { Eyebrow } from "./Eyebrow";
import styles from "./SectionHeader.module.css";

export interface SectionHeaderProps {
  eyebrow: string;
  title: string;
  description: string;
  titleId?: string;
  className?: string;
}

export function SectionHeader({
  eyebrow,
  title,
  description,
  titleId,
  className,
}: SectionHeaderProps) {
  const combinedClassName = className
    ? `${styles.header} ${className}`
    : styles.header;

  return (
    <div className={combinedClassName}>
      <Eyebrow>{eyebrow}</Eyebrow>
      <h2 id={titleId} className={styles.title}>
        {title}
      </h2>
      <p className={styles.description}>{description}</p>
    </div>
  );
}
