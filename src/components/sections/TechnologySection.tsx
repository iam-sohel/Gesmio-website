import { Container } from "@/components/ui/Container";
import { Reveal } from "@/components/ui/Reveal";
import { Section } from "@/components/ui/Section";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { TECHNOLOGIES } from "@/data/homepage";
import surfaces from "@/styles/surfaces.module.css";
import styles from "./TechnologySection.module.css";

export function TechnologySection() {
  return (
    <Section id="technology" ariaLabelledBy="technology-heading">
      <Container>
        <SectionHeader
          eyebrow="TECHNOLOGY"
          title="Modern engineering."
          titleId="technology-heading"
          description="We use modern technologies to build reliable, scalable and maintainable digital products."
        />

        <div className={styles.technologyGrid}>
          {TECHNOLOGIES.map((tech) => (
            <Reveal key={tech.name}>
              <article
                className={`${surfaces.cardSurface} ${styles.technologyCard}`}
              >
                <span>{tech.category}</span>
                <h3>{tech.name}</h3>
                <p>{tech.stack}</p>
              </article>
            </Reveal>
          ))}
        </div>
      </Container>
    </Section>
  );
}
