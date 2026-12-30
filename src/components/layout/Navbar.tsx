"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type MouseEvent } from "react";
import { Container } from "@/components/ui/Container";
import { NAV_ITEMS } from "@/data/homepage";
import type { SectionId } from "@/types/homepage";
import styles from "./Navbar.module.css";

export function Navbar() {
  const pathname = usePathname();
  const isHomePage = pathname === "/";

  const headerRef = useRef<HTMLElement | null>(null);
  const menuButtonRef = useRef<HTMLButtonElement | null>(null);
  const mobileDrawerRef = useRef<HTMLElement | null>(null);
  const primaryNavigationRef = useRef<HTMLElement | null>(null);
  const firstMobileLinkRef = useRef<HTMLAnchorElement | null>(null);

  const [scrolled, setScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState<SectionId | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    let ticking = false;

    const updateScrollState = () => {
      setScrolled(window.scrollY > 12);
    };

    const handleScroll = () => {
      if (ticking) {
        return;
      }
      ticking = true;
      requestAnimationFrame(() => {
        updateScrollState();
        ticking = false;
      });
    };

    updateScrollState();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    if (!isHomePage) {
      return;
    }

    const sections = document.querySelectorAll<HTMLElement>("section[id]");
    if (!sections.length || !("IntersectionObserver" in window)) {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) {
            continue;
          }
          const sectionId = entry.target.getAttribute("id") as SectionId | null;
          if (sectionId) {
            setActiveSection(sectionId);
          }
        }
      },
      {
        rootMargin: "-35% 0px -55% 0px",
        threshold: 0,
      }
    );

    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, [isHomePage]);

  useEffect(() => {
    if (!mobileMenuOpen) {
      return;
    }

    firstMobileLinkRef.current?.focus();

    const handleDocumentClick = (event: globalThis.MouseEvent) => {
      if (
        headerRef.current &&
        event.target instanceof Node &&
        !headerRef.current.contains(event.target)
      ) {
        setMobileMenuOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMobileMenuOpen(false);
        menuButtonRef.current?.focus();
        return;
      }

      if (event.key !== "Tab" || !mobileDrawerRef.current) {
        return;
      }

      const focusableItems =
        mobileDrawerRef.current.querySelectorAll<HTMLElement>(
          'a[href]:not([tabindex="-1"]), button:not([disabled])'
        );
      const firstItem = focusableItems.item(0);
      const lastItem = focusableItems.item(focusableItems.length - 1);

      if (!firstItem || !lastItem) {
        return;
      }

      if (event.shiftKey && document.activeElement === firstItem) {
        event.preventDefault();
        lastItem.focus();
      } else if (!event.shiftKey && document.activeElement === lastItem) {
        event.preventDefault();
        firstItem.focus();
      }
    };

    const mediaQuery = window.matchMedia("(min-width: 861px)");
    const handleResize = (event: MediaQueryListEvent) => {
      if (event.matches) {
        setMobileMenuOpen(false);
        primaryNavigationRef.current?.querySelector<HTMLElement>("a")?.focus();
      }
    };

    document.addEventListener("click", handleDocumentClick);
    document.addEventListener("keydown", handleKeyDown);
    mediaQuery.addEventListener("change", handleResize);

    return () => {
      document.removeEventListener("click", handleDocumentClick);
      document.removeEventListener("keydown", handleKeyDown);
      mediaQuery.removeEventListener("change", handleResize);
    };
  }, [mobileMenuOpen]);

  const handleSectionLinkClick = (
    event: MouseEvent<HTMLAnchorElement>,
    href: `/#${SectionId}`
  ) => {
    setMobileMenuOpen(false);

    if (!isHomePage) {
      return;
    }

    const hash = href.slice(1);
    const target = document.querySelector(hash);
    if (!target) {
      return;
    }

    event.preventDefault();
    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    const navbarHeight = headerRef.current?.offsetHeight ?? 76;
    const targetPosition =
      target.getBoundingClientRect().top + window.scrollY - navbarHeight - 12;

    window.scrollTo({
      top: Math.max(0, targetPosition),
      behavior: reducedMotion ? "auto" : "smooth",
    });

    if (mobileMenuOpen) {
      menuButtonRef.current?.focus();
    }

    if (typeof window.history.replaceState === "function") {
      window.history.replaceState(null, "", hash);
    }
  };

  const currentActiveSection = isHomePage ? activeSection : null;

  const navbarClasses = [
    styles.navbar,
    scrolled ? styles.scrolled : "",
    mobileMenuOpen ? styles.menuOpen : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <header ref={headerRef} className={navbarClasses}>
      <div className={styles.brandRule} aria-hidden="true" />
      <Container className={styles.inner}>
        <Link href="/" className={styles.logoLink} aria-label="Gesmio home">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/brand/gesmio-logo-primary.svg"
            alt="Gesmio"
            width={194}
            height={42}
            className={styles.logoImage}
          />
        </Link>

        <nav
          ref={primaryNavigationRef}
          className={styles.navigation}
          aria-label="Primary navigation"
        >
          {NAV_ITEMS.map((item) => {
            const isActive =
              currentActiveSection === item.sectionId ||
              (item.sectionId === "products" && pathname.startsWith("/products"));
            return (
              <Link
                key={item.href}
                href={item.href}
                className={isActive ? styles.active : undefined}
                aria-current={isActive ? "location" : undefined}
                onClick={(event) => handleSectionLinkClick(event, item.href)}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <Link
          href="/#contact"
          className={styles.navButton}
          onClick={(event) => handleSectionLinkClick(event, "/#contact")}
        >
          Contact Us
        </Link>

        <button
          ref={menuButtonRef}
          type="button"
          className={styles.mobileMenuButton}
          aria-label={
            mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"
          }
          aria-expanded={mobileMenuOpen}
          aria-controls="mobile-navigation"
          onClick={() => setMobileMenuOpen((prev) => !prev)}
        >
          <span aria-hidden="true" />
          <span aria-hidden="true" />
          <span aria-hidden="true" />
        </button>
      </Container>

      <nav
        ref={mobileDrawerRef}
        id="mobile-navigation"
        aria-label="Mobile navigation"
        aria-hidden={!mobileMenuOpen}
        className={styles.mobileDrawer}
      >
        {NAV_ITEMS.map((item, index) => {
          const isActive =
            (isHomePage && activeSection === item.sectionId) ||
            (item.sectionId === "products" && pathname.startsWith("/products"));
          return (
            <Link
              key={item.href}
              ref={index === 0 ? firstMobileLinkRef : undefined}
              href={item.href}
              tabIndex={mobileMenuOpen ? undefined : -1}
              className={`${styles.mobileLink} ${isActive ? styles.active : ""}`}
              aria-current={isActive ? "location" : undefined}
              onClick={(event) => handleSectionLinkClick(event, item.href)}
            >
              {item.label}
            </Link>
          );
        })}
        <Link
          href="/#contact"
          tabIndex={mobileMenuOpen ? undefined : -1}
          className={styles.mobileCta}
          onClick={(event) => handleSectionLinkClick(event, "/#contact")}
        >
          Contact Us
        </Link>
      </nav>
    </header>
  );
}
