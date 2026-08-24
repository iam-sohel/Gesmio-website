/* ============================================================
   GESMIO — COMPANY WEBSITE JAVASCRIPT
   Version: 1.0
   Purpose:
   - Navigation
   - Mobile menu
   - Smooth scrolling
   - Scroll reveal animations
   - Navbar behavior
   - Active navigation
   - Statistics animation
   - Button interactions
   - Accessibility helpers
============================================================ */

"use strict";


/* ============================================================
   1. DOM READY
============================================================ */

document.addEventListener("DOMContentLoaded", () => {

    initializeNavigation();
    initializeScrollEffects();
    initializeRevealAnimations();
    initializeCounters();
    initializeButtonEffects();
    initializeContactHandling();

    console.log("Gesmio website initialized.");
});


/* ============================================================
   2. NAVIGATION
============================================================ */

function initializeNavigation() {

    const navbar = document.querySelector(".navbar");

    if (!navbar) return;


    /*
        Add/remove navbar shadow while scrolling.
    */

    let lastScroll = 0;

    window.addEventListener(
        "scroll",
        () => {

            const currentScroll = window.scrollY;

            if (currentScroll > 30) {

                navbar.classList.add("navbar-scrolled");

            } else {

                navbar.classList.remove("navbar-scrolled");

            }


            /*
                Hide navbar when scrolling down.
                Show navbar when scrolling up.
            */

            if (
                currentScroll > lastScroll &&
                currentScroll > 150
            ) {

                navbar.classList.add("navbar-hidden");

            } else {

                navbar.classList.remove("navbar-hidden");

            }

            lastScroll = currentScroll;

        },
        { passive: true }
    );


    /*
        Smooth scrolling for internal links.
    */

    document.querySelectorAll('a[href^="#"]').forEach(link => {

        link.addEventListener("click", event => {

            const targetId =
                link.getAttribute("href");

            if (
                !targetId ||
                targetId === "#"
            ) {
                return;
            }

            const target =
                document.querySelector(targetId);

            if (!target) return;

            event.preventDefault();

            const navbarHeight =
                navbar.offsetHeight;

            const targetPosition =
                target.getBoundingClientRect().top +
                window.scrollY -
                navbarHeight -
                20;

            window.scrollTo({
                top: targetPosition,
                behavior: "smooth"
            });

        });

    });

}


/* ============================================================
   3. SCROLL EFFECTS
============================================================ */

function initializeScrollEffects() {

    const sections =
        document.querySelectorAll("section[id]");

    const navigationLinks =
        document.querySelectorAll(
            '.navigation a[href^="#"]'
        );


    if (!sections.length) return;


    const observer =
        new IntersectionObserver(
            entries => {

                entries.forEach(entry => {

                    if (!entry.isIntersecting) {
                        return;
                    }

                    const sectionId =
                        entry.target.getAttribute("id");


                    navigationLinks.forEach(link => {

                        link.classList.remove(
                            "active"
                        );


                        if (
                            link.getAttribute("href") ===
                            `#${sectionId}`
                        ) {

                            link.classList.add(
                                "active"
                            );

                        }

                    });

                });

            },
            {
                rootMargin:
                    "-35% 0px -55% 0px",

                threshold: 0
            }
        );


    sections.forEach(section => {

        observer.observe(section);

    });

}


/* ============================================================
   4. REVEAL ANIMATIONS
============================================================ */

function initializeRevealAnimations() {

    const elements =
        document.querySelectorAll(
            ".section-header, " +
            ".service-card, " +
            ".product-showcase, " +
            ".technology-card, " +
            ".manifesto, " +
            ".stat, " +
            ".cta"
        );


    if (!elements.length) return;


    elements.forEach(element => {

        element.classList.add(
            "gs-reveal"
        );

    });


    const observer =
        new IntersectionObserver(
            entries => {

                entries.forEach(entry => {

                    if (
                        !entry.isIntersecting
                    ) {
                        return;
                    }


                    entry.target.classList.add(
                        "gs-reveal-visible"
                    );


                    observer.unobserve(
                        entry.target
                    );

                });

            },
            {
                threshold: 0.12
            }
        );


    elements.forEach(element => {

        observer.observe(element);

    });

}


/* ============================================================
   5. STATISTICS COUNTER
============================================================ */

function initializeCounters() {

    const counters =
        document.querySelectorAll(
            ".stat-number"
        );


    if (!counters.length) return;


    const observer =
        new IntersectionObserver(
            entries => {

                entries.forEach(entry => {

                    if (
                        !entry.isIntersecting
                    ) {
                        return;
                    }


                    animateCounter(
                        entry.target
                    );


                    observer.unobserve(
                        entry.target
                    );

                });

            },
            {
                threshold: 0.5
            }
        );


    counters.forEach(counter => {

        observer.observe(counter);

    });

}


function animateCounter(element) {

    const originalText =
        element.textContent.trim();


    /*
        Do not animate special values.
        Example: ∞
    */

    if (
        originalText === "∞" ||
        isNaN(Number(originalText))
    ) {

        return;

    }


    const target =
        Number(originalText);


    let current = 0;

    const duration = 1000;

    const startTime =
        performance.now();


    function updateCounter(currentTime) {

        const elapsed =
            currentTime - startTime;


        const progress =
            Math.min(
                elapsed / duration,
                1
            );


        /*
            Ease-out animation.
        */

        const eased =
            1 -
            Math.pow(
                1 - progress,
                3
            );


        current =
            Math.floor(
                target * eased
            );


        element.textContent =
            String(current).padStart(
                originalText.length,
                "0"
            );


        if (progress < 1) {

            requestAnimationFrame(
                updateCounter
            );

        } else {

            element.textContent =
                originalText;

        }

    }


    requestAnimationFrame(
        updateCounter
    );

}


/* ============================================================
   6. BUTTON INTERACTIONS
============================================================ */

function initializeButtonEffects() {

    const buttons =
        document.querySelectorAll(
            ".button, .nav-button"
        );


    buttons.forEach(button => {

        button.addEventListener(
            "click",
            () => {

                button.classList.add(
                    "button-clicked"
                );


                setTimeout(() => {

                    button.classList.remove(
                        "button-clicked"
                    );

                }, 180);

            }
        );

    });

}


/* ============================================================
   7. CONTACT FORM / CONTACT LINKS
============================================================ */

function initializeContactHandling() {

    const contactLinks =
        document.querySelectorAll(
            'a[href^="mailto:"]'
        );


    contactLinks.forEach(link => {

        link.addEventListener(
            "click",
            () => {

                console.log(
                    "Opening Gesmio contact email."
                );

            }
        );

    });

}


/* ============================================================
   8. PARALLAX HERO EFFECT
============================================================ */

const hero =
    document.querySelector(".hero");

const heroGrid =
    document.querySelector(".hero-grid");

const heroGlow =
    document.querySelector(".hero-glow");


if (
    hero &&
    heroGrid &&
    heroGlow
) {

    window.addEventListener(
        "scroll",
        () => {

            const scroll =
                window.scrollY;


            if (scroll > 800) {
                return;
            }


            /*
                Very subtle movement.
                Keeps the website professional.
            */

            heroGrid.style.transform =
                `translateY(${scroll * 0.08}px)`;


            heroGlow.style.transform =
                `translateY(${scroll * 0.04}px)`;

        },
        { passive: true }
    );

}


/* ============================================================
   9. MOUSE MOVEMENT EFFECT
============================================================ */

const heroSection =
    document.querySelector(".hero");


if (heroSection) {

    heroSection.addEventListener(
        "mousemove",
        event => {

            const rect =
                heroSection.getBoundingClientRect();


            const x =
                event.clientX -
                rect.left;


            const y =
                event.clientY -
                rect.top;


            const xPercent =
                (x / rect.width) - 0.5;


            const yPercent =
                (y / rect.height) - 0.5;


            const glow =
                document.querySelector(
                    ".hero-glow"
                );


            if (!glow) return;


            glow.style.transform =
                `
                translate(
                    ${xPercent * 25}px,
                    ${yPercent * 25}px
                )
                `;

        }
    );

}


/* ============================================================
   10. REDUCED MOTION SUPPORT
============================================================ */

const prefersReducedMotion =
    window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    );


if (prefersReducedMotion.matches) {

    document.documentElement.style
        .scrollBehavior = "auto";

}


/* ============================================================
   GESMIO WEBSITE READY
============================================================ */