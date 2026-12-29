import type { Metadata } from "next";
import { Button } from "@/components/ui/Button";
import styles from "../../corporate-pages.module.css";

export const metadata: Metadata = {
  title: "HavLook — A Gesmio Product",
  description:
    "Explore HavLook, Gesmio's live online shopping marketplace for electronics, fashion, home and more.",
};

export default function HavLookPage() {
  return (
    <main id="main-content" className={styles.main}>
      <section className={styles.hero}>
        <div className={styles.inner}>
          <p className={styles.eyebrow}>GESMIO PRODUCT 01 · LIVE</p>
          <h1 className={styles.title}>A marketplace for the things you look for.</h1>
          <p className={styles.lead}>
            HavLook is Gesmio&apos;s online shopping marketplace, bringing products
            across electronics, fashion, home and kitchen, beauty, books and
            more into one place.
          </p>
          <div className={styles.meta}>
            <span className={styles.pill}>E-commerce</span>
            <span className={styles.pill}>Online marketplace</span>
            <span className={styles.pill}>Live</span>
          </div>
          <div className={styles.actions}>
            <Button href="https://havlook.com/" variant="primary" target="_blank" rel="noopener noreferrer">Visit HavLook</Button>
            <Button href="/" variant="secondary">Back to Gesmio</Button>
          </div>
        </div>
      </section>
      <section className={styles.visualWrap} aria-label="HavLook marketplace overview">
        <div className={styles.inner}>
          <div className={styles.visual}>
            <div className={styles.orb} />
            <span className={styles.visualLabel}>HAVLOOK · ONLINE SHOPPING MARKETPLACE</span>
          </div>
        </div>
      </section>
      <section className={styles.section}>
        <div className={styles.sectionInner}>
          <p className={styles.eyebrow}>THE MARKETPLACE</p>
          <h2 className={styles.sectionTitle}>Explore more in one shopping destination.</h2>
          <p className={styles.sectionCopy}>
            Browse a growing selection across everyday shopping categories.
            Visit HavLook to explore the live marketplace and its current
            product listings.
          </p>
          <div className={styles.grid}>
            <article className={styles.card}>
              <span className={styles.cardIndex}>01 / DISCOVER</span>
              <h3>Explore categories</h3>
              <p>Discover mobiles, electronics, fashion, appliances, home and kitchen, beauty, books and more.</p>
            </article>
            <article className={styles.card}>
              <span className={styles.cardIndex}>02 / SHOP</span>
              <h3>Browse products</h3>
              <p>Explore product listings, compare displayed prices and discover offers available on the marketplace.</p>
            </article>
            <article className={styles.card}>
              <span className={styles.cardIndex}>03 / CONNECT</span>
              <h3>Seller access</h3>
              <p>HavLook also provides a seller portal for merchants interested in the marketplace.</p>
            </article>
          </div>
        </div>
      </section>
      <section className={styles.cta}>
        <div className={styles.ctaInner}>
          <p className={styles.eyebrow}>EXPLORE HAVLOOK</p>
          <h2>Your next find could be a click away.</h2>
          <p>Visit the live HavLook marketplace to explore current products and categories.</p>
          <div className={styles.actions}>
            <Button href="https://havlook.com/" variant="primary" target="_blank" rel="noopener noreferrer">Shop on HavLook</Button>
          </div>
        </div>
      </section>
    </main>
  );
}
