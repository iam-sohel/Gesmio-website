# Gesmio Website

Corporate website for **Gesmio** (`gesmio.com`), being migrated from a static HTML/CSS/JavaScript implementation to **Next.js App Router + React + strict TypeScript**.

## Migration Status

- **Foundation:** Next.js App Router, React, strict TypeScript, CSS Modules and design tokens are in place.
- **Homepage:** The eight primary homepage sections, navigation, footer, reveal effects, counters and hero interactions have been ported into React components.
- **Legacy reference:** The original `index.html`, `style.css` and `main.js` are intentionally retained during the parity audit. They must not be treated as part of the Next.js runtime.
- **Open migration items:** Product detail destinations and social profile URLs are not yet available in the repository. Full visual, responsive and accessibility parity still requires browser QA.
- **CI:** A GitHub Actions workflow validates TypeScript, ESLint and the production build on pull requests and pushes to `main`. Its first run is pending.

Do not remove the legacy reference files until feature parity and browser QA have been signed off.

## Tech Stack

- **Framework:** Next.js App Router
- **UI:** React
- **Language:** TypeScript (strict mode)
- **Runtime and tooling:** Node.js and npm
- **Styling:** CSS Modules, global CSS and CSS custom properties/design tokens

## Scripts

```bash
npm run dev        # Start the Next.js development server
npm run build      # Create the production Next.js build
npm run start      # Serve the production build locally
npm run lint       # Run ESLint
npm run typecheck  # Run strict TypeScript validation
```
