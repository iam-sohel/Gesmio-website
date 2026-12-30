import { Container } from "@/components/ui/Container";
import { Reveal } from "@/components/ui/Reveal";
import { Section } from "@/components/ui/Section";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { CAPABILITIES, CAPABILITIES_CONTENT } from "@/data/homepage";
import surfaces from "@/styles/surfaces.module.css";
import styles from "./CapabilitiesSection.module.css";

export function CapabilitiesSection() {
  return (
    <Section
      id="capabilities"
      ariaLabelledBy="capabilities-heading"
      className={styles.section}
    >
      <Container>
        <SectionHeader
          eyebrow={CAPABILITIES_CONTENT.eyebrow}
          title={CAPABILITIES_CONTENT.title}
          titleId="capabilities-heading"
          description={CAPABILITIES_CONTENT.description}
        />

        <div className={styles.grid}>
          {CAPABILITIES.map((capability) => (
            <Reveal key={capability.index}>
              <article className={`${surfaces.cardSurface} ${styles.card}`}>
                <div className={styles.cardMeta}>
                  <span className={styles.index}>{capability.index}</span>
                  <span className={styles.category}>{capability.category}</span>
                </div>

                <h3>{capability.title}</h3>
                <p>{capability.description}</p>

                <ul className={styles.tagList}>
                  {capability.items.map((item) => (
                    <li key={item} className={surfaces.pillTag}>
                      {item}
                    </li>
                  ))}
                </ul>
              </article>
            </Reveal>
          ))}
        </div>
      </Container>
    </Section>
  );
}
