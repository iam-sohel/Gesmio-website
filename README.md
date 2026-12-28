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


## HRMS frontend foundation

The protected HRMS area is being added alongside the existing public corporate website. The public homepage remains at `/`; HRMS sign-in is at `/hrms/login`.

Configure the server-only API origin in the local environment:

```bash
GESMIO_API_BASE_URL=http://localhost:8080
```

Set `GESMIO_API_BASE_URL` to the approved backend origin in the deployment environment. Do not prefix this variable with `NEXT_PUBLIC_`; the browser must not call the backend directly or receive its session token.

The Next.js server routes proxy authentication to the existing backend contracts:
- `POST /api/v1/auth/login`
- `GET /api/v1/auth/me`

The access token is stored in an HttpOnly, SameSite=Lax cookie and is never returned to client-side JavaScript. The frontend does not implement its own authentication, role, permission, or employee business rules.

**Current security limitation:** the backend does not yet expose a verified token-revocation/logout contract or login rate limiting. The current sign-out action clears this browser's cookie only; it does not revoke an already-issued JWT before its expiry. Do not treat this foundation as production authentication signoff until those backend controls are available and verified. Password reset, MFA, and file upload are not represented as working frontend features.
