import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { Reveal } from "@/components/ui/Reveal";
import { Section } from "@/components/ui/Section";
import { SectionHeader } from "@/components/ui/SectionHeader";
import {
  FEATURED_PRODUCT,
  UPCOMING_HEADER,
  UPCOMING_PRODUCTS,
} from "@/data/homepage";
import surfaces from "@/styles/surfaces.module.css";
import styles from "./ProductsSection.module.css";

const PREVIEW_TILES = [0, 1, 2, 3, 4, 5] as const;

export function ProductsSection() {
  return (
    <Section id="products" ariaLabelledBy="products-heading">
      <Container>
        <SectionHeader
          eyebrow="OUR PRODUCTS"
          title="Built by Gesmio."
          titleId="products-heading"
          description="NextCart is the first product in the Gesmio ecosystem. More products are being explored."
        />

        <Reveal>
          <article className={styles.productCard}>
            <div className={styles.productContent}>
              <div className={styles.productLabel}>
                {FEATURED_PRODUCT.label}
              </div>

              <h3>{FEATURED_PRODUCT.name}</h3>

              <div className={styles.productStatus}>
                {FEATURED_PRODUCT.status}
              </div>

              <p>{FEATURED_PRODUCT.description}</p>

              <div className={styles.productTags}>
                {FEATURED_PRODUCT.tags.map((tag) => (
                  <span key={tag} className={surfaces.pillTag}>
                    {tag}
                  </span>
                ))}
              </div>

              <div className={styles.productActions}>
                <Button
                  type="button"
                  variant="primary"
                  aria-disabled="true"
                  data-unresolved-target="Gesmio-NextCart-Figma.html"
                  title={FEATURED_PRODUCT.unresolvedNote}
                >
                  {FEATURED_PRODUCT.ctaLabel}
                </Button>
              </div>
            </div>

            <div className={styles.productVisual} aria-hidden="true">
              <div className={styles.nextcartWindow}>
                <div className={styles.windowBar}>NEXTCART</div>
                <div className={styles.windowContent}>
                  <div className={styles.windowSidebar} />
                  <div className={styles.windowProducts}>
                    {PREVIEW_TILES.map((tile) => (
                      <div key={tile} />
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </article>
        </Reveal>

        <div className={styles.upcomingHeader}>
          <div>
            <Eyebrow>{UPCOMING_HEADER.eyebrow}</Eyebrow>
            <h3>{UPCOMING_HEADER.title}</h3>
          </div>

          <Button
            type="button"
            variant="secondary"
            aria-disabled="true"
            data-unresolved-target="Gesmio-Upcoming-Product-Figma.html"
            title={UPCOMING_HEADER.unresolvedNote}
          >
            {UPCOMING_HEADER.ctaLabel}
          </Button>
        </div>

        <div className={styles.upcomingGrid}>
          {UPCOMING_PRODUCTS.map((item) => (
            <Reveal key={item.label}>
              <article
                className={`${surfaces.cardSurface} ${styles.upcomingCard}`}
              >
                <span>{item.label}</span>
                <h4>{item.title}</h4>
                <p>{item.description}</p>
              </article>
            </Reveal>
          ))}
        </div>
      </Container>
    </Section>
  );
}
