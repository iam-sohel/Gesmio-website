import { Container } from "@/components/ui/Container";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { Reveal } from "@/components/ui/Reveal";
import { Section } from "@/components/ui/Section";
import styles from "./PhilosophySection.module.css";

export function PhilosophySection() {
  return (
    <Section id="philosophy" ariaLabelledBy="philosophy-heading">
      <Container>
        <Eyebrow>OUR PHILOSOPHY</Eyebrow>

        <Reveal>
          <h2 id="philosophy-heading" className={styles.manifesto}>
            We don&apos;t just <span>write code.</span> We build products people
            actually use.
          </h2>
        </Reveal>
      </Container>
    </Section>
  );
}
