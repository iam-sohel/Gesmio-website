import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { Reveal } from "@/components/ui/Reveal";
import { Section } from "@/components/ui/Section";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { FEATURED_PRODUCT, UPCOMING_HEADER, UPCOMING_PRODUCTS } from "@/data/homepage";
import surfaces from "@/styles/surfaces.module.css";
import styles from "./ProductsSection.module.css";

const MARKETPLACE_CATEGORIES = [
  "Mobiles", "Electronics", "Fashion", "Appliances",
  "Home & Kitchen", "Beauty", "Books", "More",
] as const;

export function ProductsSection() {
  return (
    <Section id="products" ariaLabelledBy="products-heading">
      <Container>
        <SectionHeader
          eyebrow="OUR PRODUCTS"
          title="Built by Gesmio."
          titleId="products-heading"
          description="HavLook is our live online shopping marketplace. More products are being explored."
        />
        <Reveal>
          <article className={styles.productCard}>
            <div className={styles.productContent}>
              <div className={styles.productLabel}>{FEATURED_PRODUCT.label}</div>
              <h3>{FEATURED_PRODUCT.name}</h3>
              <div className={styles.productStatus}>{FEATURED_PRODUCT.status}</div>
              <p>{FEATURED_PRODUCT.description}</p>
              <div className={styles.productTags}>
                {FEATURED_PRODUCT.tags.map((tag) => <span key={tag} className={surfaces.pillTag}>{tag}</span>)}
              </div>
              <div className={styles.productActions}>
                <Button href="https://havlook.com/" variant="primary" target="_blank" rel="noopener noreferrer">{FEATURED_PRODUCT.ctaLabel}</Button>
                <Button href="/products/havlook" variant="secondary">About HavLook</Button>
              </div>
            </div>
            <div className={styles.productVisual} aria-label="HavLook shopping categories">
              <div className={styles.havlookPanel}>
                <div className={styles.windowBar}>HAVLOOK <span>ONLINE MARKETPLACE</span></div>
                <div className={styles.marketplaceIntro}>
                  <strong>Find what you&apos;re looking for.</strong>
                  <p>Explore shopping categories</p>
                </div>
                <div className={styles.categoryGrid}>
                  {MARKETPLACE_CATEGORIES.map((category) => <span key={category}>{category}</span>)}
                </div>
                <a href="https://havlook.com/" target="_blank" rel="noopener noreferrer">Explore HavLook <span aria-hidden="true">↗</span></a>
              </div>
            </div>
          </article>
        </Reveal>
        <div className={styles.upcomingHeader}>
          <div><Eyebrow>{UPCOMING_HEADER.eyebrow}</Eyebrow><h3>{UPCOMING_HEADER.title}</h3></div>
          <Button href="/products" variant="secondary">{UPCOMING_HEADER.ctaLabel}</Button>
        </div>
        <div className={styles.upcomingGrid}>
          {UPCOMING_PRODUCTS.map((item) => (
            <Reveal key={item.label}>
              <article className={`${surfaces.cardSurface} ${styles.upcomingCard}`}>
                <span>{item.label}</span><h4>{item.title}</h4><p>{item.description}</p>
              </article>
            </Reveal>
          ))}
        </div>
      </Container>
    </Section>
  );
}
