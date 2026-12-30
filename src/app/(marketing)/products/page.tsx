import type { Metadata } from "next";
import { Button } from "@/components/ui/Button";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { CONTACT_EMAIL, CONTACT_MAILTO, HAVLOOK_URL } from "@/data/homepage";
import styles from "../corporate-pages.module.css";

export const metadata: Metadata = {
  title: "Products",
  description:
    "Explore software products built by Gesmio, led by HavLook, our live online shopping marketplace.",
};

export default function ProductsPage() {
  return (
    <main id="main-content" className={styles.main}>
      <section className={styles.hero}>
        <div className={styles.inner}>
          <Eyebrow>Gesmio Products</Eyebrow>
          <h1 className={styles.title}>
            Focused software products, released when ready.
          </h1>
          <p className={styles.lead}>
            Gesmio builds practical digital platforms with disciplined
            engineering. Explore our live flagship product below.
          </p>
          <div className={styles.actions}>
            <Button href="/products/havlook" variant="primary">
              HavLook Overview
              <span aria-hidden="true">→</span>
            </Button>
            <Button href="/" variant="secondary">
              Back to Home
            </Button>
          </div>
        </div>
      </section>

      <section className={styles.section}>
        <div className={styles.inner}>
          <Eyebrow>Portfolio</Eyebrow>
          <h2 className={styles.sectionTitle}>Live Product</h2>
          <p className={styles.sectionCopy}>
            We list products only when they are publicly available or backed by
            verifiable engineering work.
          </p>

          <div className={styles.gridTwo}>
            <article className={styles.card}>
              <span className={styles.cardIndex}>Flagship Product · Live</span>
              <h3>HavLook</h3>
              <p>
                A publicly accessible online shopping marketplace spanning twelve
                consumer categories including electronics, fashion, mobiles,
                appliances, home and kitchen, beauty, grocery, books, sports,
                furniture, toys, and automotive.
              </p>
              <div className={`${styles.actions} ${styles.cardActions}`}>
                <Button href="/products/havlook" size="sm" variant="primary">
                  Product Overview
                </Button>
                <Button
                  href={HAVLOOK_URL}
                  size="sm"
                  variant="secondary"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Visit HavLook ↗
                </Button>
              </div>
            </article>

            <article className={styles.card}>
              <span className={styles.cardIndex}>Internal Engineering</span>
              <h3>Workforce Operations Platform (HRMS)</h3>
              <p>
                An internal employee operations web platform developed with a
                Next.js App Router backend-for-frontend layer, reusable UI
                primitives, and a Java / Spring Boot / PostgreSQL backend.
              </p>
              <div className={`${styles.actions} ${styles.cardActions}`}>
                <Button href="/#evidence" size="sm" variant="secondary">
                  View Engineering Evidence
                </Button>
              </div>
            </article>
          </div>
        </div>
      </section>

      <section className={styles.ctaWrap}>
        <div className={styles.inner}>
          <div className={styles.ctaPanel}>
            <Eyebrow>Contact</Eyebrow>
            <h2>Product or partnership enquiries.</h2>
            <p>
              For enquiries about HavLook or general business communication with
              Gesmio, email us directly at {CONTACT_EMAIL}.
            </p>
            <div className={styles.actions}>
              <Button href={CONTACT_MAILTO} variant="primary">
                Email {CONTACT_EMAIL}
                <span aria-hidden="true">→</span>
              </Button>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
