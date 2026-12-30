import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { HERO_CONTENT } from "@/data/homepage";
import styles from "./HeroSection.module.css";

export function HeroSection() {
  return (
    <section id="home" className={styles.hero} aria-labelledby="hero-heading">
      <Container className={styles.grid}>
        <div className={styles.copy}>
          <Eyebrow>{HERO_CONTENT.eyebrow}</Eyebrow>

          <h1 id="hero-heading" className={styles.heading}>
            {HERO_CONTENT.heading}
          </h1>

          <p className={styles.description}>{HERO_CONTENT.description}</p>

          <div className={styles.actions}>
            <Button
              href={HERO_CONTENT.primaryCta.href}
              variant="primary"
              responsiveFullWidth
            >
              {HERO_CONTENT.primaryCta.label}
              <span aria-hidden="true">→</span>
            </Button>
            <Button
              href={HERO_CONTENT.secondaryCta.href}
              variant="secondary"
              responsiveFullWidth
            >
              {HERO_CONTENT.secondaryCta.label}
            </Button>
          </div>
        </div>

        <aside className={styles.summaryCard} aria-label="Company overview">
          <div className={styles.summaryHeader}>
            <span className={styles.summaryTitle}>
              {HERO_CONTENT.summaryTitle}
            </span>
            <span className={styles.summaryTag}>GESMIO</span>
          </div>

          <dl className={styles.summaryList}>
            {HERO_CONTENT.summaryRows.map((row) => (
              <div key={row.label} className={styles.summaryRow}>
                <dt>{row.label}</dt>
                <dd>{row.value}</dd>
              </div>
            ))}
          </dl>
        </aside>
      </Container>
    </section>
  );
}
