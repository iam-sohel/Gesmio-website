import type { Metadata } from "next";
import { Button } from "@/components/ui/Button";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { HAVLOOK_CATEGORIES, HAVLOOK_URL } from "@/data/homepage";
import styles from "../../corporate-pages.module.css";

export const metadata: Metadata = {
  title: "HavLook",
  description:
    "Overview of HavLook, Gesmio's live multi-category online shopping marketplace at havlook.com.",
};

export default function HavLookPage() {
  return (
    <main id="main-content" className={styles.main}>
      <section className={styles.hero}>
        <div className={styles.inner}>
          <Eyebrow>Flagship Product</Eyebrow>
          <h1 className={styles.title}>HavLook</h1>
          <p className={styles.lead}>
            HavLook is Gesmio&apos;s live online shopping marketplace at
            havlook.com, bringing twelve everyday shopping categories together
            in one responsive web storefront.
          </p>

          <div className={styles.meta}>
            <span className={styles.statusPill}>
              <span className={styles.statusDot} aria-hidden="true" />
              Live Marketplace
            </span>
            <span className={styles.pill}>E-Commerce</span>
            <span className={styles.pill}>12 Categories</span>
            <span className={styles.pill}>havlook.com</span>
          </div>

          <div className={styles.actions}>
            <Button
              href={HAVLOOK_URL}
              variant="primary"
              target="_blank"
              rel="noopener noreferrer"
            >
              Visit HavLook
              <span aria-hidden="true">↗</span>
            </Button>
            <Button href="/products" variant="secondary">
              All Products
            </Button>
          </div>
        </div>
      </section>

      <section className={styles.section}>
        <div className={styles.inner}>
          <Eyebrow>Marketplace Categories</Eyebrow>
          <h2 className={styles.sectionTitle}>
            Twelve live shopping categories.
          </h2>
          <p className={styles.sectionCopy}>
            Category coverage reflects the live public storefront at
            havlook.com. Visit the marketplace directly to browse current
            listings.
          </p>

          <div className={styles.categoryGrid}>
            {HAVLOOK_CATEGORIES.map((category) => (
              <span key={category} className={styles.categoryCard}>
                {category}
              </span>
            ))}
          </div>
        </div>
      </section>

      <section className={`${styles.section} ${styles.sectionLight}`}>
        <div className={styles.inner}>
          <Eyebrow>Available Journeys</Eyebrow>
          <h2 className={styles.sectionTitle}>
            Core buyer capabilities on the live web platform.
          </h2>

          <div className={styles.grid}>
            <article className={styles.card}>
              <span className={styles.cardIndex}>01 · Discovery</span>
              <h3>Search &amp; Category Browsing</h3>
              <p>
                Shoppers can search products and brands or navigate directly
                across twelve structured category storefronts on desktop and
                mobile browsers.
              </p>
            </article>

            <article className={styles.card}>
              <span className={styles.cardIndex}>02 · Product Details</span>
              <h3>Listing &amp; Comparison Views</h3>
              <p>
                Individual product pages present listing descriptions, displayed
                pricing, stock status indicators, and quantity selection.
              </p>
            </article>

            <article className={styles.card}>
              <span className={styles.cardIndex}>03 · Shopper Flows</span>
              <h3>Cart, Wishlist &amp; Accounts</h3>
              <p>
                Dedicated cart, wishlist, and customer sign-in routes support
                saving items and managing shopping journeys from the header or
                mobile navigation bar.
              </p>
            </article>
          </div>
        </div>
      </section>

      <section className={styles.ctaWrap}>
        <div className={styles.inner}>
          <div className={styles.ctaPanel}>
            <Eyebrow>Explore Live Product</Eyebrow>
            <h2>Visit HavLook directly.</h2>
            <p>
              Browse the live marketplace storefront and current product
              categories at havlook.com.
            </p>
            <div className={styles.actions}>
              <Button
                href={HAVLOOK_URL}
                variant="primary"
                target="_blank"
                rel="noopener noreferrer"
              >
                Open havlook.com
                <span aria-hidden="true">↗</span>
              </Button>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
