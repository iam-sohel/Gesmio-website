# Gesmio Website

Corporate website for **Gesmio** (`gesmio.com`), built with **Next.js App Router + React + strict TypeScript + CSS Modules**.

## Public Corporate Architecture

- **Route group:** Public corporate pages live under `src/app/(marketing)/` with a dedicated light enterprise design system (`src/styles/corporate-tokens.css`) scoped strictly to `.corporate-root`.
- **Homepage (`/`):** Executive corporate structure covering Hero, About Gesmio (with distilled principles), Products (HavLook flagship live marketplace), Engineering Capabilities (verified stack and practices), Product & Engineering Evidence, Contact (`hello@gesmio.com`), and Footer.
- **Product routes:** `/products` and `/products/havlook` inherit the corporate navigation, footer, and light theme inside `src/app/(marketing)/products/`.
- **Legacy redirect:** `src/app/products/nextcart/page.tsx` preserves a redirect to `/products/havlook`.
- **Brand assets:** Official primary SVG logo is stored unmodified at `public/brand/gesmio-logo-primary.svg`, with derived symbol icon (`src/app/icon.svg`), Apple touch icon (`src/app/apple-icon.png`), and Open Graph card (`public/brand/gesmio-og-image.png`).
- **Legacy static reference:** `index.html`, `style.css` and `main.js` are retained at the repo root until separately approved for deletion. They are excluded from the Next.js runtime.
- **CI:** A GitHub Actions workflow validates TypeScript, ESLint and the production build on pull requests and pushes to `main`.

## Tech Stack

- **Framework:** Next.js App Router
- **UI:** React
- **Language:** TypeScript (strict mode, `typedRoutes`)
- **Runtime and tooling:** Node.js and npm
- **Styling:** CSS Modules, global CSS and scoped CSS custom properties/design tokens

## Scripts

```bash
npm run dev        # Start the Next.js development server
npm run build      # Create the production Next.js build
npm run start      # Serve the production build locally
npm run lint       # Run ESLint
npm run typecheck  # Run strict TypeScript validation
```

## HRMS frontend foundation

The protected HRMS area is isolated inside `.hrms-root` (`src/app/hrms/`) and retains its dark enterprise workspace tokens independently of the public corporate site. The public homepage remains at `/`; HRMS sign-in is at `/hrms/login`.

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
