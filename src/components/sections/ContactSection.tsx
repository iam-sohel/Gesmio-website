import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { Reveal } from "@/components/ui/Reveal";
import { Section } from "@/components/ui/Section";
import { CONTACT_CONTENT } from "@/data/homepage";
import styles from "./ContactSection.module.css";

export function ContactSection() {
  return (
    <Section
      id="contact"
      ariaLabelledBy="contact-heading"
      className={styles.section}
    >
      <Container>
        <Reveal>
          <div className={styles.panel}>
            <div>
              <Eyebrow>{CONTACT_CONTENT.eyebrow}</Eyebrow>
              <h2 id="contact-heading" className={styles.heading}>
                {CONTACT_CONTENT.title}
              </h2>
              <p className={styles.description}>
                {CONTACT_CONTENT.description}
              </p>
            </div>

            <div className={styles.emailBlock}>
              <span className={styles.emailLabel}>Direct Email</span>
              <a href={CONTACT_CONTENT.emailHref} className={styles.emailValue}>
                {CONTACT_CONTENT.email}
              </a>
              <div className={styles.actions}>
                <Button
                  href={CONTACT_CONTENT.emailHref}
                  variant="primary"
                  responsiveFullWidth
                >
                  {CONTACT_CONTENT.ctaLabel}
                  <span aria-hidden="true">→</span>
                </Button>
              </div>
            </div>
          </div>
        </Reveal>
      </Container>
    </Section>
  );
}
