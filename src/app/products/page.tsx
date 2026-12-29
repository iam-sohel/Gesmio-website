import type { Metadata } from "next";
import { Button } from "@/components/ui/Button";
import styles from "../corporate-pages.module.css";

export const metadata: Metadata = {
  title: "Products — Gesmio",
  description: "Explore digital products built within the Gesmio ecosystem.",
};

export default function ProductsPage() {
  return (
    <main id="main-content" className={styles.main}>
      <section className={styles.hero}>
        <div className={styles.inner}>
          <p className={styles.eyebrow}>THE GESMIO ECOSYSTEM</p>
          <h1 className={styles.title}>Ideas become products.</h1>
          <p className={styles.lead}>We build and evolve digital products with a focus on useful experiences, thoughtful engineering and long-term value.</p>
          <div className={styles.actions}>
            <Button href="/products/havlook" variant="primary">Discover HavLook</Button>
            <Button href="/" variant="secondary">Back to Gesmio</Button>
          </div>
        </div>
      </section>
      <section className={styles.section}>
        <div className={styles.sectionInner}>
          <p className={styles.eyebrow}>PRODUCT PORTFOLIO</p>
          <h2 className={styles.sectionTitle}>Built with purpose. Released with care.</h2>
          <p className={styles.sectionCopy}>Our portfolio grows as ideas are researched, validated and developed. Explore our live marketplace.</p>
          <div className={styles.grid}>
            <article className={styles.card}>
              <span className={styles.cardIndex}>PRODUCT 01 · LIVE</span>
              <h3>HavLook</h3>
              <p>An online shopping marketplace spanning electronics, fashion, home and kitchen, beauty, books and additional categories.</p>
              <div className={styles.actions}>
                <Button href="/products/havlook" size="sm" variant="secondary">Explore HavLook</Button>
              </div>
            </article>
            <article className={styles.card}>
              <span className={styles.cardIndex}>FUTURE EXPLORATION</span>
              <h3>More to come</h3>
              <p>Additional product concepts are explored and shared when they are ready.</p>
            </article>
            <article className={styles.card}>
              <span className={styles.cardIndex}>GESMIO LABS</span>
              <h3>Experiment. Learn. Build.</h3>
              <p>Exploring emerging technologies and ideas that may shape future products.</p>
              <div className={styles.actions}>
                <Button href="/#labs" size="sm" variant="secondary">Discover Gesmio Labs</Button>
              </div>
            </article>
          </div>
        </div>
      </section>
      <section className={styles.cta}>
        <div className={styles.ctaInner}>
          <p className={styles.eyebrow}>HAVE A PRODUCT IDEA?</p>
          <h2>Let&apos;s build what comes next.</h2>
          <p>For partnerships, product enquiries and collaboration opportunities, get in touch with Gesmio.</p>
          <div className={styles.actions}>
            <Button href="mailto:hello@gesmio.com" variant="primary">Start a conversation</Button>
          </div>
        </div>
      </section>
    </main>
  );
}
