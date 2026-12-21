# Gesmio Website

Corporate website for **Gesmio** (`gesmio.com`), currently undergoing a phased migration from static HTML/CSS/JS to **Next.js (App Router) + strict TypeScript** with pure CSS, CSS Modules, and design tokens.

## Migration Status

- **Phase 0:** Read-only repository discovery audit completed.
- **Phase 1 (Current):** Next.js + TypeScript foundation on branch `feat/nextjs-typescript-migration`.
- Legacy static files (`index.html`, `style.css`, `main.js`) remain preserved in the repository root during migration.

## Tech Stack

- **Framework:** Next.js (App Router)
- **Language:** TypeScript (strict mode)
- **Styling:** Pure CSS, CSS Modules, and CSS Custom Properties (`src/styles/tokens.css`, `src/app/globals.css`)
- **Typography:** Preserved `--font-sans` stack (`Inter` with system fallbacks; ready for `next/font/local` self-hosting in a later phase)

## Scripts

```bash
npm run dev        # Start local Next.js development server
npm run build      # Create production Next.js build
npm run start      # Serve production build locally
npm run lint       # Run ESLint
npm run typecheck  # Run strict TypeScript check (tsc --noEmit)
```
