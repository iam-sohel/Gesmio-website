"use client";

import { useEffect, useRef, useState } from "react";

export interface StatCounterProps {
  value: string;
  className?: string;
}

export function StatCounter({ value, className }: StatCounterProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [displayValue, setDisplayValue] = useState(value);
  const animatedRef = useRef(false);

  useEffect(() => {
    const element = ref.current;
    if (!element || animatedRef.current) {
      return;
    }

    const trimmed = value.trim();
    const target = Number(trimmed);
    const isAnimatable =
      trimmed !== "" &&
      trimmed !== "∞" &&
      !Number.isNaN(target) &&
      Number.isFinite(target);

    if (!isAnimatable) {
      return;
    }

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (reducedMotion || !("IntersectionObserver" in window)) {
      return;
    }

    let rafId = 0;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting || animatedRef.current) {
            continue;
          }

          animatedRef.current = true;
          observer.unobserve(entry.target);

          const duration = 1000;
          const startTime = performance.now();

          const updateCounter = (currentTime: number) => {
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            const current = Math.floor(target * eased);

            if (progress < 1) {
              setDisplayValue(String(current).padStart(trimmed.length, "0"));
              rafId = requestAnimationFrame(updateCounter);
            } else {
              setDisplayValue(trimmed);
            }
          };

          rafId = requestAnimationFrame(updateCounter);
        }
      },
      { threshold: 0.5 }
    );

    observer.observe(element);

    return () => {
      observer.disconnect();
      if (rafId) {
        cancelAnimationFrame(rafId);
      }
    };
  }, [value]);

  return (
    <div ref={ref} className={className}>
      {displayValue}
    </div>
  );
}
