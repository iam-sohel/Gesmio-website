import { Container } from "@/components/ui/Container";
import { FOOTER_COLUMNS } from "@/data/homepage";
import styles from "./Footer.module.css";

export function Footer() {
  return (
    <footer className={styles.footer}>
      <Container className={styles.grid}>
        <div className={styles.brand}>
          <strong>GESMIO</strong>
          <p>Building software for what&apos;s next.</p>
        </div>

        {FOOTER_COLUMNS.map((column) => (
          <div key={column.heading} className={styles.column}>
            <h4>{column.heading}</h4>
            {column.links.map((link) =>
              link.href ? (
                <a
                  key={link.label}
                  href={link.href}
                  target={link.href.startsWith("https://") ? "_blank" : undefined}
                  rel={link.href.startsWith("https://") ? "noopener noreferrer" : undefined}
                >
                  {link.label}
                </a>
              ) : (
                <span
                  key={link.label}
                  className={styles.unresolvedLink}
                  aria-disabled="true"
                  title={link.unresolvedNote}
                >
                  {link.label}
                </span>
              )
            )}
          </div>
        ))}
      </Container>

      <Container className={styles.bottom}>
        <span>© 2026 Gesmio. All rights reserved.</span>
        <span>Software · Products · Innovation</span>
      </Container>
    </footer>
  );
}
