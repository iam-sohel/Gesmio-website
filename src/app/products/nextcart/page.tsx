import type { Metadata } from "next";
import { Button } from "@/components/ui/Button";
import styles from "../../corporate-pages.module.css";

export const metadata: Metadata = {
  title: "NextCart — A Gesmio Product",
  description: "Discover NextCart, a modern e-commerce platform being developed by Gesmio.",
};

export default function NextCartPage() {
  return (
    <main id="main-content" className={styles.main}>
      <section className={styles.hero}>
        <div className={styles.inner}>
          <p className={styles.eyebrow}>GESMIO PRODUCT 01 · IN DEVELOPMENT</p>
          <h1 className={styles.title}>A more thoughtful online shopping experience.</h1>
          <p className={styles.lead}>NextCart is a modern e-commerce platform being developed by Gesmio, with the ambition to make online shopping smarter, simpler and more personal.</p>
          <div className={styles.meta}><span className={styles.pill}>E-commerce</span><span className={styles.pill}>Digital product</span><span className={styles.pill}>In development</span></div>
          <div className={styles.actions}><Button href="mailto:hello@gesmio.com?subject=NextCart%20enquiry" variant="primary">Enquire about NextCart</Button><Button href="/#products" variant="secondary">Back to products</Button></div>
        </div>
      </section>
      <section className={styles.visualWrap} aria-label="NextCart visual direction"><div className={styles.inner}><div className={styles.visual}><div className={styles.orb} /><span className={styles.visualLabel}>NextCart · Product identity study</span></div></div></section>
      <section className={styles.section}><div className={styles.sectionInner}><p className={styles.eyebrow}>THE PRODUCT DIRECTION</p><h2 className={styles.sectionTitle}>Designed around the experience of shopping online.</h2><p className={styles.sectionCopy}>NextCart is the first product in the Gesmio ecosystem. It is currently in development. Product capabilities, availability and launch details will be shared as they are confirmed.</p><div className={styles.grid}><article className={styles.card}><span className={styles.cardIndex}>01 / PURPOSE</span><h3>Make shopping simpler</h3><p>A product direction focused on reducing friction in the online shopping journey.</p></article><article className={styles.card}><span className={styles.cardIndex}>02 / EXPERIENCE</span><h3>Put people first</h3><p>Build a clear, considered experience around real customer needs.</p></article><article className={styles.card}><span className={styles.cardIndex}>03 / PLATFORM</span><h3>Built to evolve</h3><p>A digital commerce product being shaped and engineered by Gesmio.</p></article></div></div></section>
      <section className={styles.cta}><div className={styles.ctaInner}><p className={styles.eyebrow}>STAY IN THE LOOP</p><h2>Interested in what we are building?</h2><p>Contact Gesmio for product enquiries, collaboration or future updates about NextCart.</p><div className={styles.actions}><Button href="mailto:hello@gesmio.com?subject=NextCart%20updates" variant="primary">Contact Gesmio</Button></div></div></section>
    </main>
  );
}
