import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { Reveal } from "@/components/ui/Reveal";
import { Section } from "@/components/ui/Section";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { FEATURED_PRODUCT, HAVLOOK_CATEGORIES } from "@/data/homepage";
import styles from "./ProductsSection.module.css";

export function ProductsSection() {
  return (
    <Section
      id="products"
      ariaLabelledBy="products-heading"
      className={styles.section}
    >
      <Container>
        <SectionHeader
          eyebrow="Products"
          title="Our flagship live product."
          titleId="products-heading"
          description="Gesmio focuses on delivering real, functional software products. HavLook is our active online shopping marketplace."
        />

        <Reveal>
          <article className={styles.productCard}>
            <div className={styles.productContent}>
              <div className={styles.metaRow}>
                <Eyebrow>{FEATURED_PRODUCT.eyebrow}</Eyebrow>
                <span className={styles.statusBadge}>
                  <span className={styles.statusDot} aria-hidden="true" />
                  {FEATURED_PRODUCT.status}
                </span>
              </div>

              <h3 className={styles.productName}>{FEATURED_PRODUCT.name}</h3>
              <p className={styles.productDescription}>
                {FEATURED_PRODUCT.description}
              </p>

              <ul className={styles.highlightList}>
                {FEATURED_PRODUCT.profileHighlights.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>

              <div className={styles.productActions}>
                <Button
                  href={FEATURED_PRODUCT.primaryCta.href}
                  variant="primary"
                  target="_blank"
                  rel="noopener noreferrer"
                  responsiveFullWidth
                >
                  {FEATURED_PRODUCT.primaryCta.label}
                  <span aria-hidden="true">↗</span>
                </Button>
                <Button
                  href={FEATURED_PRODUCT.secondaryCta.href}
                  variant="secondary"
                  responsiveFullWidth
                >
                  {FEATURED_PRODUCT.secondaryCta.label}
                </Button>
              </div>
            </div>

            <div
              className={styles.profilePanel}
              aria-label="HavLook verified marketplace profile"
            >
              <div className={styles.profileHeader}>
                <span className={styles.profileLabel}>
                  {FEATURED_PRODUCT.profileLabel}
                </span>
                <a
                  href={FEATURED_PRODUCT.primaryCta.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.profileDomain}
                >
                  {FEATURED_PRODUCT.profileDomain}
                  <span aria-hidden="true">↗</span>
                </a>
              </div>

              <p className={styles.categoriesHeading}>
                12 Live Shopping Categories
              </p>

              <div className={styles.categoryGrid}>
                {HAVLOOK_CATEGORIES.map((category) => (
                  <span key={category} className={styles.categoryItem}>
                    {category}
                  </span>
                ))}
              </div>
            </div>
          </article>
        </Reveal>
      </Container>
    </Section>
  );
}
