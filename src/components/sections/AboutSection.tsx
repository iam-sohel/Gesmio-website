import { Container } from "@/components/ui/Container";
import { Reveal } from "@/components/ui/Reveal";
import { Section } from "@/components/ui/Section";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { ABOUT_CONTENT, PRINCIPLES } from "@/data/homepage";
import surfaces from "@/styles/surfaces.module.css";
import styles from "./AboutSection.module.css";

export function AboutSection() {
  return (
    <Section
      id="about"
      ariaLabelledBy="about-heading"
      className={styles.section}
    >
      <Container>
        <SectionHeader
          eyebrow={ABOUT_CONTENT.eyebrow}
          title={ABOUT_CONTENT.title}
          titleId="about-heading"
          description={ABOUT_CONTENT.description}
        />

        <div className={styles.principleGrid}>
          {PRINCIPLES.map((principle) => (
            <Reveal key={principle.index}>
              <article
                className={`${surfaces.cardSurface} ${styles.principleCard}`}
              >
                <span className={styles.index}>{principle.index}</span>
                <h3>{principle.title}</h3>
                <p>{principle.description}</p>
              </article>
            </Reveal>
          ))}
        </div>
      </Container>
    </Section>
  );
}
