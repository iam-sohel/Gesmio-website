import { Container } from "@/components/ui/Container";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { Reveal } from "@/components/ui/Reveal";
import { Section } from "@/components/ui/Section";
import { LABS_CONTENT } from "@/data/homepage";
import surfaces from "@/styles/surfaces.module.css";
import styles from "./LabsSection.module.css";

export function LabsSection() {
  return (
    <Section id="labs" ariaLabelledBy="labs-heading">
      <Container>
        <Reveal>
          <div className={`${surfaces.featurePanel} ${styles.labsPanel}`}>
            <div>
              <Eyebrow>{LABS_CONTENT.eyebrow}</Eyebrow>
              <h2 id="labs-heading" className={surfaces.panelHeading}>
                {LABS_CONTENT.headingLine1}
                <br />
                {LABS_CONTENT.headingLine2}
              </h2>
            </div>

            <div>
              <p className={styles.description}>{LABS_CONTENT.description}</p>

              <div className={styles.labsTags}>
                {LABS_CONTENT.tags.map((tag) => (
                  <span
                    key={tag}
                    className={`${surfaces.pillTag} ${styles.labsTag}`}
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </Reveal>
      </Container>
    </Section>
  );
}
