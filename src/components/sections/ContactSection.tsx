import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { Reveal } from "@/components/ui/Reveal";
import { Section } from "@/components/ui/Section";
import { CONTACT_CONTENT } from "@/data/homepage";
import surfaces from "@/styles/surfaces.module.css";
import styles from "./ContactSection.module.css";

export function ContactSection() {
  return (
    <Section id="contact" ariaLabelledBy="contact-heading">
      <Container>
        <Reveal>
          <div className={`${surfaces.featurePanel} ${styles.contactPanel}`}>
            <div>
              <Eyebrow>{CONTACT_CONTENT.eyebrow}</Eyebrow>
              <h2 id="contact-heading" className={surfaces.panelHeading}>
                {CONTACT_CONTENT.headingLine1}
                <br />
                {CONTACT_CONTENT.headingLine2}
              </h2>
            </div>

            <div>
              <p className={styles.description}>
                {CONTACT_CONTENT.description}
              </p>

              <div className={styles.actions}>
                <Button
                  href={CONTACT_CONTENT.emailHref}
                  variant="primary"
                  responsiveFullWidth
                >
                  {CONTACT_CONTENT.ctaLabel}
                </Button>
              </div>
            </div>
          </div>
        </Reveal>
      </Container>
    </Section>
  );
}
