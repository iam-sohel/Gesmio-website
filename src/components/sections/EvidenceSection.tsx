import Link from "next/link";
import { Container } from "@/components/ui/Container";
import { Reveal } from "@/components/ui/Reveal";
import { Section } from "@/components/ui/Section";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { EVIDENCE_CONTENT, EVIDENCE_ITEMS } from "@/data/homepage";
import surfaces from "@/styles/surfaces.module.css";
import styles from "./EvidenceSection.module.css";

export function EvidenceSection() {
  return (
    <Section
      id="evidence"
      ariaLabelledBy="evidence-heading"
      className={styles.section}
    >
      <Container>
        <SectionHeader
          eyebrow={EVIDENCE_CONTENT.eyebrow}
          title={EVIDENCE_CONTENT.title}
          titleId="evidence-heading"
          description={EVIDENCE_CONTENT.description}
        />

        <div className={styles.grid}>
          {EVIDENCE_ITEMS.map((item) => (
            <Reveal key={item.index}>
              <article className={`${surfaces.cardSurface} ${styles.card}`}>
                <div className={styles.meta}>
                  <span className={styles.category}>
                    {item.index} · {item.category}
                  </span>
                  <span className={styles.status}>{item.status}</span>
                </div>

                <h3>{item.title}</h3>
                <p className={styles.description}>{item.description}</p>

                <ul className={styles.details}>
                  {item.details.map((detail) => (
                    <li key={detail}>{detail}</li>
                  ))}
                </ul>

                {item.href && item.linkLabel ? (
                  <div className={styles.cardFooter}>
                    {item.href.startsWith("https://") ? (
                      <a
                        href={item.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={styles.link}
                      >
                        {item.linkLabel}
                        <span aria-hidden="true">↗</span>
                      </a>
                    ) : (
                      <Link href={item.href} className={styles.link}>
                        {item.linkLabel}
                        <span aria-hidden="true">→</span>
                      </Link>
                    )}
                  </div>
                ) : null}
              </article>
            </Reveal>
          ))}
        </div>
      </Container>
    </Section>
  );
}
