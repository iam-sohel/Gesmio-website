import type {
  CapabilityItem,
  EvidenceItem,
  FooterColumn,
  NavItem,
  PrincipleItem,
} from "@/types/homepage";

export const CONTACT_EMAIL = "hello@gesmio.com" as const;
export const CONTACT_MAILTO = "mailto:hello@gesmio.com" as const;
export const HAVLOOK_URL = "https://havlook.com/" as const;

export const NAV_ITEMS: readonly NavItem[] = [
  { label: "About", href: "/#about", sectionId: "about" },
  { label: "Products", href: "/#products", sectionId: "products" },
  { label: "Capabilities", href: "/#capabilities", sectionId: "capabilities" },
  { label: "Evidence", href: "/#evidence", sectionId: "evidence" },
  { label: "Contact", href: "/#contact", sectionId: "contact" },
];

export const HERO_CONTENT = {
  eyebrow: "Software & Digital Products",
  heading: "Software products built with engineering discipline.",
  description:
    "Gesmio designs, builds, and operates digital products—anchored by our live online shopping marketplace, HavLook, and structured full-stack engineering.",
  primaryCta: { label: "Explore HavLook", href: "/#products" as const },
  secondaryCta: { label: "Contact Gesmio", href: "/#contact" as const },
  summaryTitle: "At a Glance",
  summaryRows: [
    { label: "Flagship Product", value: "HavLook — Live Marketplace" },
    { label: "Core Focus", value: "Digital Products & Web Platforms" },
    { label: "Primary Stack", value: "Next.js · TypeScript · Java · PostgreSQL" },
    { label: "Direct Enquiries", value: CONTACT_EMAIL },
  ],
} as const;

export const ABOUT_CONTENT = {
  eyebrow: "About Gesmio",
  title: "Focused on practical software, built to last.",
  description:
    "Gesmio is a software product company centered on clear design, disciplined engineering, and real utility. Rather than chasing abstract trends, we concentrate on building and operating functional digital products.",
} as const;

export const PRINCIPLES: readonly PrincipleItem[] = [
  {
    index: "01",
    title: "Purpose-Built Products",
    description:
      "We shape software around concrete user workflows and everyday needs, releasing products when they are ready to serve real audiences.",
  },
  {
    index: "02",
    title: "Structured Engineering",
    description:
      "Strict static typing, explicit service boundaries, and maintainable codebases guide how we design web applications and backend systems.",
  },
  {
    index: "03",
    title: "Clarity in Execution",
    description:
      "From product interfaces to system architecture, we prioritize straightforward communication, accessible navigation, and thoughtful simplicity.",
  },
];

export const HAVLOOK_CATEGORIES = [
  "Mobiles",
  "Fashion",
  "Electronics",
  "Appliances",
  "Home & Kitchen",
  "Beauty",
  "Grocery",
  "Books",
  "Sports",
  "Furniture",
  "Toys",
  "Automotive",
] as const;

export const FEATURED_PRODUCT = {
  eyebrow: "Flagship Product · Live",
  name: "HavLook",
  status: "Live Online Marketplace",
  description:
    "HavLook is Gesmio's publicly accessible multi-category online shopping marketplace, bringing everyday consumer categories, product discovery, search, cart, and wishlist journeys into a single web platform.",
  primaryCta: { label: "Visit HavLook", href: HAVLOOK_URL },
  secondaryCta: { label: "Product Overview", href: "/products/havlook" as const },
  profileLabel: "Verified Marketplace Profile",
  profileDomain: "havlook.com",
  profileHighlights: [
    "Publicly accessible web storefront",
    "Product search & category browsing",
    "Cart, wishlist & account flows",
  ],
} as const;

export const CAPABILITIES_CONTENT = {
  eyebrow: "Engineering Capabilities",
  title: "Grounded in verified tools and disciplined practices.",
  description:
    "Our engineering capabilities reflect the technologies and verification workflows actively used across our product and platform codebases.",
} as const;

export const CAPABILITIES: readonly CapabilityItem[] = [
  {
    index: "01",
    category: "Frontend Engineering",
    title: "Modern Web Applications",
    description:
      "Structured multi-route web applications built with modular styling, reusable primitives, and keyboard-accessible navigation.",
    items: [
      "Next.js App Router",
      "React",
      "TypeScript (strict mode)",
      "CSS Modules & Design Tokens",
    ],
  },
  {
    index: "02",
    category: "Backend & Data",
    title: "API & Relational Data Systems",
    description:
      "Service-oriented backend engineering focused on typed HTTP APIs, input validation, standardized error responses, and relational modeling.",
    items: ["Java 21", "Spring Boot", "REST APIs", "PostgreSQL"],
  },
  {
    index: "03",
    category: "Architecture",
    title: "Session & API Boundaries",
    description:
      "Clear separation between browser interfaces and backend origins through server-side proxy routes and cookie-based session handling.",
    items: [
      "Server-Side BFF Proxying",
      "HttpOnly Cookie Sessions",
      "Node.js Runtime & Tooling",
      "Route-Group Isolation",
    ],
  },
  {
    index: "04",
    category: "Quality Discipline",
    title: "Automated Checks & Verification",
    description:
      "Pull requests and branch updates are validated with repeatable static checks, builds, and targeted authorization unit tests.",
    items: [
      "Strict Type Checking",
      "ESLint Validation",
      "GitHub Actions CI",
      "Isolated Authorization Tests",
    ],
  },
];

export const EVIDENCE_CONTENT = {
  eyebrow: "Product & Engineering Evidence",
  title: "Real products and verifiable engineering work.",
  description:
    "We present the software we actually build and maintain—without fabricated client logos, testimonials, or unverified metrics.",
} as const;

export const EVIDENCE_ITEMS: readonly EvidenceItem[] = [
  {
    index: "01",
    category: "Live Product",
    title: "HavLook Online Marketplace",
    status: "Live",
    description:
      "Public multi-category shopping marketplace operating at havlook.com with browsing across twelve consumer categories, product detail views, search, cart, wishlist, and customer account workflows.",
    details: [
      "12 live shopping categories",
      "Responsive desktop & mobile web storefront",
      "Publicly reachable at havlook.com",
    ],
    linkLabel: "Read product overview",
    href: "/products/havlook",
  },
  {
    index: "02",
    category: "Internal Platform",
    title: "Workforce Operations Platform (HRMS)",
    status: "Active Engineering",
    description:
      "Internal employee operations workspace engineered with a Next.js App Router backend-for-frontend layer, reusable accessible UI primitives, and a Java / Spring Boot / PostgreSQL service backed by automated authorization tests.",
    details: [
      "Modular multi-screen employee workspace",
      "Server-side API proxy & cookie session boundary",
      "Isolated CI authorization test suite",
    ],
  },
  {
    index: "03",
    category: "Web Architecture",
    title: "Gesmio Corporate Web Platform",
    status: "Live Codebase",
    description:
      "Transitioned from static HTML/CSS/JavaScript into a strictly typed Next.js App Router codebase featuring route-group theme isolation, reduced-motion accessibility support, and automated CI build validation.",
    details: [
      "Strict TypeScript & typed routing",
      "Isolated design token architecture",
      "Automated typecheck, lint & build checks",
    ],
  },
];

export const CONTACT_CONTENT = {
  eyebrow: "Contact",
  title: "Business & product enquiries.",
  description:
    "For enquiries about HavLook, potential partnerships, or general business communication with Gesmio, please reach out directly by email.",
  ctaLabel: `Email ${CONTACT_EMAIL}`,
  email: CONTACT_EMAIL,
  emailHref: CONTACT_MAILTO,
} as const;

export const FOOTER_COLUMNS: readonly FooterColumn[] = [
  {
    heading: "Company",
    links: [
      { label: "About", href: "/#about" },
      { label: "Capabilities", href: "/#capabilities" },
      { label: "Evidence", href: "/#evidence" },
      { label: "Contact", href: "/#contact" },
    ],
  },
  {
    heading: "Products",
    links: [
      { label: "HavLook Overview", href: "/products/havlook" },
      { label: "Visit HavLook", href: HAVLOOK_URL },
      { label: "All Products", href: "/products" },
    ],
  },
  {
    heading: "Direct Contact",
    links: [{ label: CONTACT_EMAIL, href: CONTACT_MAILTO }],
  },
];
