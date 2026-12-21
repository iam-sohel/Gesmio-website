"use client";

import { useEffect, useRef, type MouseEvent } from "react";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { HERO_CONTENT } from "@/data/homepage";
import styles from "./HeroSection.module.css";

export function HeroSection() {
  const heroRef = useRef<HTMLElement | null>(null);
  const gridRef = useRef<HTMLDivElement | null>(null);
  const glowTrackRef = useRef<HTMLDivElement | null>(null);
  const mouseFrameRef = useRef<number | null>(null);

  useEffect(() => {
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (motionQuery.matches) {
      return;
    }

    let scrollTicking = false;

    const updateParallax = () => {
      const grid = gridRef.current;
      if (!grid) {
        return;
      }

      const scrollY = window.scrollY;
      if (scrollY > 800) {
        grid.style.transform = "";
      } else {
        grid.style.transform = `translate3d(0, ${scrollY * 0.08}px, 0)`;
      }
    };

    const handleScroll = () => {
      if (scrollTicking) {
        return;
      }
      scrollTicking = true;
      requestAnimationFrame(() => {
        updateParallax();
        scrollTicking = false;
      });
    };

    window.addEventListener("scroll", handleScroll, { passive: true });

    return () => {
      window.removeEventListener("scroll", handleScroll);
      if (mouseFrameRef.current !== null) {
        cancelAnimationFrame(mouseFrameRef.current);
      }
    };
  }, []);

  const handleMouseMove = (event: MouseEvent<HTMLElement>) => {
    const hero = heroRef.current;
    const glowTrack = glowTrackRef.current;
    if (!hero || !glowTrack) {
      return;
    }

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    if (mouseFrameRef.current !== null) {
      return;
    }

    const { clientX, clientY } = event;
    mouseFrameRef.current = requestAnimationFrame(() => {
      const rect = hero.getBoundingClientRect();
      const xPercent = (clientX - rect.left) / rect.width - 0.5;
      const yPercent = (clientY - rect.top) / rect.height - 0.5;

      glowTrack.style.transform = `translate3d(${xPercent * 25}px, ${yPercent * 25}px, 0)`;
      mouseFrameRef.current = null;
    });
  };

  const handleMouseLeave = () => {
    if (mouseFrameRef.current !== null) {
      cancelAnimationFrame(mouseFrameRef.current);
      mouseFrameRef.current = null;
    }
    if (glowTrackRef.current) {
      glowTrackRef.current.style.transform = "";
    }
  };

  return (
    <section
      ref={heroRef}
      className={styles.hero}
      id="home"
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
    >
      <div ref={gridRef} className={styles.heroGrid} aria-hidden="true" />
      <div
        ref={glowTrackRef}
        className={styles.heroGlowTrack}
        aria-hidden="true"
      >
        <div className={styles.heroGlow} />
      </div>

      <Container className={styles.heroContent}>
        <Eyebrow>{HERO_CONTENT.eyebrow}</Eyebrow>

        <h1>
          {HERO_CONTENT.headingLine1}
          <br />
          {HERO_CONTENT.headingLine2}
        </h1>

        <p className={styles.heroDescription}>{HERO_CONTENT.description}</p>

        <div className={styles.heroActions}>
          <Button
            href={HERO_CONTENT.primaryCta.href}
            variant="primary"
            responsiveFullWidth
          >
            {HERO_CONTENT.primaryCta.label}
          </Button>
          <Button
            href={HERO_CONTENT.secondaryCta.href}
            variant="secondary"
            responsiveFullWidth
          >
            {HERO_CONTENT.secondaryCta.label}
          </Button>
        </div>

        <div className={styles.heroMeta}>
          {HERO_CONTENT.meta.map((item) => (
            <span key={item}>{item}</span>
          ))}
        </div>
      </Container>
    </section>
  );
}
