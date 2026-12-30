import Link from "next/link";
import { Container } from "@/components/ui/Container";
import { FOOTER_COLUMNS } from "@/data/homepage";
import styles from "./Footer.module.css";

export function Footer() {
  return (
    <footer className={styles.footer}>
      <Container className={styles.grid}>
        <div className={styles.brand}>
          <Link href="/" className={styles.logoLink} aria-label="Gesmio home">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/brand/gesmio-logo-primary.svg"
              alt="Gesmio"
              width={185}
              height={40}
              className={styles.logoImage}
            />
          </Link>
          <p>
            Software products and digital platforms engineered with clarity and
            discipline.
          </p>
        </div>

        {FOOTER_COLUMNS.map((column) => (
          <div key={column.heading} className={styles.column}>
            <h3 className={styles.heading}>{column.heading}</h3>
            {column.links.map((link) => {
              const isExternal = link.href.startsWith("https://");
              const isMailto = link.href.startsWith("mailto:");
              if (isExternal || isMailto) {
                return (
                  <a
                    key={link.label}
                    href={link.href}
                    target={isExternal ? "_blank" : undefined}
                    rel={isExternal ? "noopener noreferrer" : undefined}
                    className={styles.link}
                  >
                    {link.label}
                    {isExternal ? (
                      <span aria-hidden="true" className={styles.externalMark}>
                        ↗
                      </span>
                    ) : null}
                  </a>
                );
              }
              return (
                <Link key={link.label} href={link.href} className={styles.link}>
                  {link.label}
                </Link>
              );
            })}
          </div>
        ))}
      </Container>

      <Container className={styles.bottom}>
        <span>© 2026 Gesmio.</span>
        <span>Gesmio · Enterprise Technology</span>
      </Container>
    </footer>
  );
}
