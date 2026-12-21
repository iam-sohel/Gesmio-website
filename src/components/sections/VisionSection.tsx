import { Container } from "@/components/ui/Container";
import { Reveal } from "@/components/ui/Reveal";
import { Section } from "@/components/ui/Section";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { StatCounter } from "@/components/ui/StatCounter";
import { STATS } from "@/data/homepage";
import styles from "./VisionSection.module.css";

export function VisionSection() {
  return (
    <Section id="vision" ariaLabelledBy="vision-heading">
      <Container>
        <SectionHeader
          eyebrow="Building For What's Next"
          title="One company. Many possibilities."
          titleId="vision-heading"
          description="NextCart is the beginning. Gesmio is designed to grow into a family of useful digital products."
        />

        <div className={styles.stats}>
          {STATS.map((stat) => (
            <Reveal key={stat.label} className={styles.stat}>
              <StatCounter value={stat.value} className={styles.statNumber} />
              <div className={styles.statText}>{stat.label}</div>
            </Reveal>
          ))}
        </div>
      </Container>
    </Section>
  );
}
