import type { Metadata } from "next";
import { Button } from "@/components/ui/Button";
import styles from "../corporate-pages.module.css";

export const metadata: Metadata = {
  title: "Products — Gesmio",
  description: "Explore products being built and explored within the Gesmio ecosystem.",
};

export default function ProductsPage() {
  return (
    <main id="main-content" className={styles.main}>
      <section className={styles.hero}>
        <div className={styles.inner}>
          <p className={styles.eyebrow}>THE GESMIO ECOSYSTEM</p>
          <h1 className={styles.title}>Ideas become products.</h1>
          <p className={styles.lead}>We build and explore digital products with a focus on useful experiences, thoughtful engineering and long-term value.</p>
          <div className={styles.actions}><Button href="/products/nextcart" variant="primary">Discover NextCart</Button><Button href="/#contact" variant="secondary">Talk to our team</Button></div>
        </div>
      </section>
      <section className={styles.section}><div className={styles.sectionInner}><p className={styles.eyebrow}>PRODUCT PORTFOLIO</p><h2 className={styles.sectionTitle}>Built with purpose. Released with care.</h2><p className={styles.sectionCopy}>Our portfolio grows as ideas are researched, validated and developed. We share product details when they are ready to be presented.</p><div className={styles.grid}><article className={styles.card}><span className={styles.cardIndex}>PRODUCT 01 · IN DEVELOPMENT</span><h3>NextCart</h3><p>A modern e-commerce platform designed to make online shopping smarter, simpler and more personal.</p><div className={styles.actions}><Button href="/products/nextcart" size="sm" variant="secondary">Explore NextCart</Button></div></article><article className={styles.card}><span className={styles.cardIndex}>FUTURE EXPLORATION</span><h3>More to come</h3><p>Additional product concepts are being explored. Details will be announced when confirmed.</p></article><article className={styles.card}><span className={styles.cardIndex}>GESMIO LABS</span><h3>Experiment. Learn. Build.</h3><p>Exploring emerging technologies and ideas that may shape future products.</p><div className={styles.actions}><Button href="/#labs" size="sm" variant="secondary">Explore Gesmio Labs</Button></div></article></div></div></section>
      <section className={styles.cta}><div className={styles.ctaInner}><p className={styles.eyebrow}>HAVE A PRODUCT IDEA?</p><h2>Let's build what comes next.</h2><p>For partnerships, product enquiries and collaboration opportunities, get in touch with Gesmio.</p><div className={styles.actions}><Button href="mailto:hello@gesmio.com" variant="primary">Start a conversation</Button></div></div></section>
    </main>
  );
}
