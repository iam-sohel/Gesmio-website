# Gesmio Modern UI/UX Audit

**Audit date:** 2026-12-21  
**Base branch:** `main`  
**Base commit:** `0895985b386e032c2ddfe6bb723ae1c8e2a5b25c`  
**Audit branch:** `feat/modern-uiux-incremental-audit-20261221`  
**Direction:** Modern premium corporate  
**Delivery model:** Incremental, section-by-section

## Scope and method

This is a read-only source review of the merged Next.js App Router implementation. It inspected the root/app entry points, global styles, design tokens, shared surface styles, navigation, hero, products, contact, shared section/reveal/counter components, homepage content data, metadata, package scripts, and TypeScript configuration.

No production UI code, dependencies, legacy files, or deployment settings were changed during this audit. This review does not replace hands-on browser QA at desktop, tablet, and mobile breakpoints.

## Verified architecture

- Next.js App Router entry: `src/app/layout.tsx` and `src/app/page.tsx`.
- Homepage is composed from eight React section components: Hero, About, Products, Technology, Labs, Philosophy, Vision, and Contact.
- Shared layout and UI components exist for Navbar, Footer, Container, Button, Eyebrow, Reveal, Section, SectionHeader, and StatCounter.
- Styling uses global CSS, CSS Modules, and CSS custom properties in `src/styles/tokens.css`.
- TypeScript strict mode is enabled and `allowJs` is false.
- Package scripts include `typecheck`, `lint`, `build`, `dev`, and `start`.
- The original root `index.html`, `style.css`, and `main.js` still exist. They are not the App Router entry and remain preserved as migration references. They have **not** been removed.

## Current design foundation

The current visual language is a dark technology-oriented theme:
- Background: near-black charcoal.
- Accent colors: purple and mint.
- Surfaces: layered dark cards with subtle borders and gradients.
- Shape language: rounded cards and pill-shaped controls.
- Typography: Inter/system fallback stack with tight display-heading tracking.
- Motion: reveal, hover, glow, parallax, and scroll interactions with reduced-motion handling in several components.

This is a usable starting point. The redesign should refine hierarchy, spacing, readability, and consistency rather than replace the brand direction without evidence.

## Findings

### P1 — Resolve navigation and mobile-menu accessibility details
- Navbar implements a responsive drawer, Escape-to-close, outside-click close, and breakpoint-based close.
- The drawer sets `aria-hidden` and removes closed links from tab order, but there is no explicit focus transfer into the drawer, focus restoration to the trigger, or focus containment while open.
- The desktop navbar can hide while scrolling down. Browser testing should verify discoverability and ensure keyboard focus is not moved off-screen.
- Verify active-section state, anchor offsets, browser back/forward behaviour, and reduced-motion behaviour manually.

### P1 — Establish a consistent responsive layout scale
- Responsive breakpoints are currently authored per component (commonly 1000px, 800px, and 520px).
- Several section styles use independent padding, gaps, and heading scales.
- Introduce shared spacing/container/type tokens only after comparing all sections, to avoid visual regressions from a premature global change.
- Test 1440px, 1280px, 1024px, 800px, 390px, and 360px widths.

### P1 — Product calls-to-action have unresolved destinations
- NextCart and Upcoming Products buttons are intentionally marked `aria-disabled` and carry unresolved legacy destination notes.
- Do not make them look like working links or invent routes. Keep disabled/clearly unavailable until destination pages or approved URLs are supplied.
- Product preview artwork is decorative and hidden from assistive technology; do not present it as a live product screenshot.

### P2 — Typography and content rhythm
- Existing tokens define colors, radii, shadows, easing, and a font stack, but not a complete type scale or spacing scale.
- Define reusable display, section-heading, body, caption, and label styles in the design foundation phase.
- Check line lengths and text contrast across all sections, not only the hero.

### P2 — Motion and interaction consistency
- Hero uses pointer-follow glow and scroll parallax; reveal and counters use IntersectionObserver.
- Reduced-motion handling exists in global CSS and selected components. Validate all motion paths, including pointer effects and initial entrance states, with OS reduced-motion enabled.
- Keep motion subtle and purposeful; avoid adding animation that delays content access or harms mobile performance.

### P2 — Contact and social destinations
- Contact CTA uses a mailto link to hello@gesmio.com.
- GitHub and LinkedIn profile URLs are not present in the homepage data; do not invent destinations.
- Confirm the email address and provide official social URLs before converting placeholders into active external links.

### P3 — Metadata and production polish
- Base title, description, Open Graph and Twitter metadata are present.
- Review social preview imagery, canonical URL, favicon/app icons, and final domain metadata during the production-readiness phase.
- These are not blockers for beginning visual improvements.

## Incremental implementation sequence

1. **Phase 1 — Design foundation:** audit and standardize design tokens, typography, spacing, container widths, button states, card surfaces, and focus states. Avoid changing page content.
2. **Phase 2 — Hero:** refine hierarchy, visual balance, CTA emphasis, and responsive composition. Validate reduced motion.
3. **Phase 3 — About and Products:** refine section rhythm and product presentation while preserving factual content and unresolved-link safeguards.
4. **Phase 4 — Technology, Labs, Philosophy, Vision:** align card grids, typography, spacing, and section transitions.
5. **Phase 5 — Contact, Navbar, Footer:** improve conversion clarity, mobile navigation accessibility, and footer consistency.
6. **Phase 6 — Regression QA:** desktop/tablet/mobile, keyboard-only, reduced motion, contrast, links, build, typecheck, lint, and performance checks.

Each implementation phase should use a focused pull request from an isolated branch, with screenshots and validation evidence before merge.

## Audit limitations / pending evidence

- No browser screenshots or automated visual-regression output were available to this source audit.
- Responsive and interaction findings are code-review observations, not confirmed runtime defects.
- Original legacy files were not modified or deleted.
- No hosting, deployment, or production domain configuration was changed or verified in this audit.

## Recommendation

Start with **Phase 1: Design Foundation**, then redesign the Hero as the first visible incremental UI change. Keep this audit branch documentation-only until the team reviews the findings; implement UI changes on a subsequent focused branch or explicitly approved follow-up branch.
