/* ============================================================
   GESMIO — COMPANY WEBSITE JAVASCRIPT
   Version: 2.0
   Purpose:
   - Navigation
   - Mobile navigation
   - Smooth scrolling
   - Active navigation state
   - Navbar scroll behavior
   - Scroll reveal animations
   - Statistics counters
   - Button interactions
   - Hero parallax
   - Hero mouse interaction
   - Accessibility helpers
   - Reduced motion support
   - Performance optimizations
============================================================ */

"use strict";


/* ============================================================
   GLOBAL STATE
============================================================ */

const Gesmio = {
    reducedMotion: false,
    navbar: null,
    hero: null,
    heroGrid: null,
    heroGlow: null,
    ticking: false,
    lastScrollY: 0
};


/* ============================================================
   DOM READY
============================================================ */

document.addEventListener("DOMContentLoaded", () => {

    initializeAccessibility();
    initializeNavigation();
    initializeScrollEffects();
    initializeRevealAnimations();
    initializeCounters();
    initializeButtonEffects();
    initializeContactHandling();
    initializeHeroEffects();
    initializeMobileNavigation();

    console.log("Gesmio website initialized — v2.0");

});


/* ============================================================
   ACCESSIBILITY
============================================================ */

function initializeAccessibility() {

    const motionQuery = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    );

    Gesmio.reducedMotion = motionQuery.matches;

    if (Gesmio.reducedMotion) {

        document.documentElement.style.scrollBehavior = "auto";

        document.documentElement.classList.add(
            "reduced-motion"
        );

    }

    const handleMotionChange = (event) => {

        Gesmio.reducedMotion = event.matches;

        document.documentElement.classList.toggle(
            "reduced-motion",
            event.matches
        );

    };

    if (typeof motionQuery.addEventListener === "function") {

        motionQuery.addEventListener(
            "change",
            handleMotionChange
        );

    } else if (typeof motionQuery.addListener === "function") {

        motionQuery.addListener(handleMotionChange);

    }

}


/* ============================================================
   NAVIGATION
============================================================ */

function initializeNavigation() {

    const navbar = document.querySelector(".navbar");

    if (!navbar) {
        return;
    }

    Gesmio.navbar = navbar;

    /*
        Smooth scrolling for internal navigation links.
    */

    const navigationLinks = document.querySelectorAll(
        'a[href^="#"]'
    );

    navigationLinks.forEach((link) => {

        link.addEventListener("click", (event) => {

            const targetId = link.getAttribute("href");

            if (!targetId || targetId === "#") {
                return;
            }

            let target;

            try {
                target = document.querySelector(targetId);
            } catch {
                return;
            }

            if (!target) {
                return;
            }

            event.preventDefault();

            const navbarHeight =
                navbar.offsetHeight;

            const targetPosition =
                target.getBoundingClientRect().top +
                window.scrollY -
                navbarHeight -
                20;

            window.scrollTo({
                top: Math.max(0, targetPosition),
                behavior: Gesmio.reducedMotion
                    ? "auto"
                    : "smooth"
            });

            /*
                Close mobile menu after navigation.
            */

            closeMobileMenu();

            /*
                Update URL without forcing page reload.
            */

            if (
                history.replaceState &&
                targetId !== "#"
            ) {

                history.replaceState(
                    null,
                    "",
                    targetId
                );

            }

        });

    });


    /*
        Initial navbar state.
    */

    updateNavbarState(window.scrollY);

}


/* ============================================================
   NAVBAR SCROLL BEHAVIOR
============================================================ */

function updateNavbarState(currentScroll) {

    const navbar = Gesmio.navbar;

    if (!navbar) {
        return;
    }

    /*
        Add shadow/background state after scrolling.
    */

    navbar.classList.toggle(
        "navbar-scrolled",
        currentScroll > 30
    );


    /*
        Hide navbar while scrolling down.
        Show navbar while scrolling up.

        Do not hide navbar at the very top.
    */

    if (
        currentScroll > Gesmio.lastScrollY &&
        currentScroll > 150
    ) {

        navbar.classList.add(
            "navbar-hidden"
        );

    } else {

        navbar.classList.remove(
            "navbar-hidden"
        );

    }

    Gesmio.lastScrollY = currentScroll;

}


/* ============================================================
   SCROLL EFFECTS
============================================================ */

function initializeScrollEffects() {

    const sections = document.querySelectorAll(
        "section[id]"
    );

    const navigationLinks = document.querySelectorAll(
        '.navigation a[href^="#"]'
    );

    if (!sections.length) {
        return;
    }

    if (
        !("IntersectionObserver" in window)
    ) {

        return;

    }

    const observer = new IntersectionObserver(
        (entries) => {

            entries.forEach((entry) => {

                if (!entry.isIntersecting) {
                    return;
                }

                const sectionId =
                    entry.target.getAttribute("id");

                navigationLinks.forEach((link) => {

                    link.classList.remove("active");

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


    sections.forEach((section) => {

        observer.observe(section);

    });

}


/* ============================================================
   REVEAL ANIMATIONS
============================================================ */

function initializeRevealAnimations() {

    const elements = document.querySelectorAll(
        [
            ".section-header",
            ".service-card",
            ".about-card",
            ".product-showcase",
            ".product-card",
            ".technology-card",
            ".upcoming-card",
            ".manifesto",
            ".stat",
            ".labs-container",
            ".contact-container",
            ".cta"
        ].join(", ")
    );


    if (!elements.length) {
        return;
    }


    /*
        If reduced motion is enabled,
        reveal everything immediately.
    */

    if (Gesmio.reducedMotion) {

        elements.forEach((element) => {

            element.classList.add(
                "gs-reveal-visible"
            );

        });

        return;

    }


    elements.forEach((element) => {

        element.classList.add(
            "gs-reveal"
        );

    });


    if (!("IntersectionObserver" in window)) {

        elements.forEach((element) => {

            element.classList.add(
                "gs-reveal-visible"
            );

        });

        return;

    }


    const observer = new IntersectionObserver(
        (entries) => {

            entries.forEach((entry) => {

                if (!entry.isIntersecting) {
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
            threshold: 0.12,
            rootMargin: "0px 0px -40px 0px"
        }
    );


    elements.forEach((element) => {

        observer.observe(element);

    });

}


/* ============================================================
   STATISTICS COUNTERS
============================================================ */

function initializeCounters() {

    const counters = document.querySelectorAll(
        ".stat-number"
    );

    if (!counters.length) {
        return;
    }


    if (Gesmio.reducedMotion) {

        return;

    }


    if (!("IntersectionObserver" in window)) {

        return;

    }


    const observer = new IntersectionObserver(
        (entries) => {

            entries.forEach((entry) => {

                if (!entry.isIntersecting) {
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


    counters.forEach((counter) => {

        observer.observe(counter);

    });

}


/* ============================================================
   COUNTER ANIMATION
============================================================ */

function animateCounter(element) {

    if (
        !element ||
        element.dataset.counterAnimated === "true"
    ) {

        return;

    }


    const originalText =
        element.textContent.trim();


    /*
        Special values such as:
        ∞
        N/A
        etc.
    */

    if (
        originalText === "∞" ||
        originalText === "" ||
        isNaN(Number(originalText))
    ) {

        return;

    }


    const target = Number(originalText);

    if (!Number.isFinite(target)) {
        return;
    }


    element.dataset.counterAnimated = "true";


    const duration = 1000;

    const startTime = performance.now();


    function updateCounter(currentTime) {

        const elapsed =
            currentTime - startTime;

        const progress =
            Math.min(
                elapsed / duration,
                1
            );


        /*
            Ease-out cubic.
        */

        const eased =
            1 -
            Math.pow(
                1 - progress,
                3
            );


        const current =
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
   BUTTON INTERACTIONS
============================================================ */

function initializeButtonEffects() {

    const buttons = document.querySelectorAll(
        ".button, .nav-button"
    );

    if (!buttons.length) {
        return;
    }


    buttons.forEach((button) => {

        button.addEventListener(
            "click",
            () => {

                if (Gesmio.reducedMotion) {
                    return;
                }


                button.classList.add(
                    "button-clicked"
                );


                window.setTimeout(() => {

                    button.classList.remove(
                        "button-clicked"
                    );

                }, 180);

            }
        );

    });

}


/* ============================================================
   CONTACT HANDLING
============================================================ */

function initializeContactHandling() {

    const contactLinks =
        document.querySelectorAll(
            'a[href^="mailto:"]'
        );


    contactLinks.forEach((link) => {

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
   HERO EFFECTS
============================================================ */

function initializeHeroEffects() {

    const hero =
        document.querySelector(".hero");

    if (!hero) {
        return;
    }


    const heroGrid =
        hero.querySelector(".hero-grid");

    const heroGlow =
        hero.querySelector(".hero-glow");


    Gesmio.hero = hero;
    Gesmio.heroGrid = heroGrid;
    Gesmio.heroGlow = heroGlow;


    /*
        Do not enable movement effects
        when reduced motion is requested.
    */

    if (Gesmio.reducedMotion) {
        return;
    }


    /*
        Mouse movement effect.
    */

    if (heroGlow) {

        let mouseFrame = null;

        hero.addEventListener(
            "mousemove",
            (event) => {

                if (mouseFrame) {
                    return;
                }


                mouseFrame =
                    requestAnimationFrame(() => {

                        const rect =
                            hero.getBoundingClientRect();


                        const x =
                            event.clientX -
                            rect.left;


                        const y =
                            event.clientY -
                            rect.top;


                        const xPercent =
                            (x / rect.width) -
                            0.5;


                        const yPercent =
                            (y / rect.height) -
                            0.5;


                        heroGlow.style.setProperty(
                            "--mouse-x",
                            `${xPercent * 25}px`
                        );

                        heroGlow.style.setProperty(
                            "--mouse-y",
                            `${yPercent * 25}px`
                        );


                        heroGlow.style.transform =
                            `translate(${xPercent * 25}px, ${yPercent * 25}px)`;


                        mouseFrame = null;

                    });

            }
        );


        hero.addEventListener(
            "mouseleave",
            () => {

                heroGlow.style.transform =
                    "";

            }
        );

    }

}


/* ============================================================
   HERO PARALLAX
============================================================ */

function updateHeroParallax(scrollY) {

    if (
        Gesmio.reducedMotion ||
        !Gesmio.hero
    ) {

        return;

    }


    if (
        scrollY > 800
    ) {

        if (Gesmio.heroGrid) {
            Gesmio.heroGrid.style.transform = "";
        }

        return;

    }


    if (Gesmio.heroGrid) {

        Gesmio.heroGrid.style.transform =
            `translate3d(0, ${scrollY * 0.08}px, 0)`;

    }

}


/* ============================================================
   GLOBAL SCROLL HANDLER
============================================================ */

function initializeGlobalScrollHandler() {

    let ticking = false;


    const handleScroll = () => {

        const currentScroll =
            window.scrollY;


        if (ticking) {
            return;
        }


        ticking = true;


        requestAnimationFrame(() => {

            updateNavbarState(
                currentScroll
            );

            updateHeroParallax(
                currentScroll
            );


            ticking = false;

        });

    };


    window.addEventListener(
        "scroll",
        handleScroll,
        {
            passive: true
        }
    );

}


/* ============================================================
   MOBILE NAVIGATION
============================================================ */

function initializeMobileNavigation() {

    const navbar =
        document.querySelector(".navbar");

    if (!navbar) {
        return;
    }


    const navigation =
        navbar.querySelector(".navigation");

    if (!navigation) {
        return;
    }


    /*
        If the project already contains
        a mobile menu button, use it.
    */

    let menuButton =
        navbar.querySelector(
            ".mobile-menu-button"
        );


    /*
        Otherwise create one.
    */

    if (!menuButton) {

        menuButton =
            document.createElement("button");

        menuButton.type = "button";

        menuButton.className =
            "mobile-menu-button";

        menuButton.setAttribute(
            "aria-label",
            "Open navigation menu"
        );

        menuButton.setAttribute(
            "aria-expanded",
            "false"
        );

        menuButton.innerHTML = `
            <span></span>
            <span></span>
            <span></span>
        `;


        /*
            Insert before the navigation.
        */

        navigation.parentNode.insertBefore(
            menuButton,
            navigation
        );

    }


    menuButton.addEventListener(
        "click",
        () => {

            const isOpen =
                navbar.classList.toggle(
                    "mobile-menu-open"
                );


            menuButton.setAttribute(
                "aria-expanded",
                String(isOpen)
            );


            menuButton.setAttribute(
                "aria-label",
                isOpen
                    ? "Close navigation menu"
                    : "Open navigation menu"
            );

        }
    );


    /*
        Close menu when a navigation
        link is selected.
    */

    navigation
        .querySelectorAll("a")
        .forEach((link) => {

            link.addEventListener(
                "click",
                () => {

                    closeMobileMenu();

                }
            );

        });


    /*
        Close menu when clicking outside.
    */

    document.addEventListener(
        "click",
        (event) => {

            if (
                !navbar.contains(event.target)
            ) {

                closeMobileMenu();

            }

        }
    );


    /*
        Close menu with Escape.
    */

    document.addEventListener(
        "keydown",
        (event) => {

            if (
                event.key === "Escape"
            ) {

                closeMobileMenu();

            }

        }
    );

}


/* ============================================================
   CLOSE MOBILE MENU
============================================================ */

function closeMobileMenu() {

    const navbar =
        document.querySelector(".navbar");

    if (!navbar) {
        return;
    }


    navbar.classList.remove(
        "mobile-menu-open"
    );


    const menuButton =
        navbar.querySelector(
            ".mobile-menu-button"
        );


    if (menuButton) {

        menuButton.setAttribute(
            "aria-expanded",
            "false"
        );

        menuButton.setAttribute(
            "aria-label",
            "Open navigation menu"
        );

    }

}


/* ============================================================
   KEYBOARD ACCESSIBILITY
============================================================ */

function initializeKeyboardAccessibility() {

    document.addEventListener(
        "keydown",
        (event) => {

            if (
                event.key !== "Tab"
            ) {

                return;

            }


            document.body.classList.add(
                "keyboard-navigation"
            );

        }
    );


    document.addEventListener(
        "mousedown",
        () => {

            document.body.classList.remove(
                "keyboard-navigation"
            );

        }
    );

}


/* ============================================================
   INITIALIZE ACCESSIBILITY HELPERS
============================================================ */

initializeKeyboardAccessibility();


/* ============================================================
   START GLOBAL SCROLL HANDLER
============================================================ */

initializeGlobalScrollHandler();


/* ============================================================
   GESMIO WEBSITE READY
============================================================ */
