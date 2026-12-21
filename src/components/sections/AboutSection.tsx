import { Container } from "@/components/ui/Container";
import { Reveal } from "@/components/ui/Reveal";
import { Section } from "@/components/ui/Section";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { SERVICES } from "@/data/homepage";
import surfaces from "@/styles/surfaces.module.css";
import styles from "./AboutSection.module.css";

export function AboutSection() {
  return (
    <Section id="about" ariaLabelledBy="about-heading">
      <Container>
        <SectionHeader
          eyebrow="What We Build"
          title="Ideas into products."
          titleId="about-heading"
          description="We combine product thinking, engineering and design to turn ambitious ideas into useful software."
        />

        <div className={styles.serviceGrid}>
          {SERVICES.map((service) => (
            <Reveal key={service.number}>
              <article
                className={`${surfaces.cardSurface} ${styles.serviceCard}`}
              >
                <div className={styles.cardNumber}>{service.number}</div>
                <h3>{service.title}</h3>
                <p>{service.description}</p>
              </article>
            </Reveal>
          ))}
        </div>
      </Container>
    </Section>
  );
}
