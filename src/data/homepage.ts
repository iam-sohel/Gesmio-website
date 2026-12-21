import type {
  FooterColumn,
  NavItem,
  ServiceItem,
  StatItem,
  TechnologyItem,
  UpcomingProductItem,
} from "@/types/homepage";

export const NAV_ITEMS: readonly NavItem[] = [
  { label: "About", href: "#about", sectionId: "about" },
  { label: "Products", href: "#products", sectionId: "products" },
  { label: "Technology", href: "#technology", sectionId: "technology" },
  { label: "Gesmio Labs", href: "#labs", sectionId: "labs" },
  { label: "Contact", href: "#contact", sectionId: "contact" },
];

export const HERO_CONTENT = {
  eyebrow: "SOFTWARE · PRODUCTS · INNOVATION",
  headingLine1: "We build software",
  headingLine2: "for what's next.",
  description:
    "Gesmio is a software product company building modern digital experiences, platforms and products for the world ahead.",
  primaryCta: { label: "Explore Products →", href: "#products" as const },
  secondaryCta: { label: "Discover Gesmio", href: "#about" as const },
  meta: ["01 — SOFTWARE PRODUCTS", "01 — NEXTCART", "2026 →"],
} as const;

export const SERVICES: readonly ServiceItem[] = [
  {
    number: "01 / PRODUCT",
    title: "Product Engineering",
    description: "Scalable software built around real user needs.",
  },
  {
    number: "02 / DESIGN",
    title: "Modern Experiences",
    description: "Interfaces that feel simple, clear and intentional.",
  },
  {
    number: "03 / INNOVATION",
    title: "Future Thinking",
    description: "Exploring AI, cloud and emerging technologies.",
  },
];

export const FEATURED_PRODUCT = {
  label: "PRODUCT 01 · FEATURED",
  name: "NextCart",
  status: "IN DEVELOPMENT",
  description:
    "A modern e-commerce platform designed to make online shopping smarter, simpler and more personal.",
  tags: ["E-Commerce", "Web Platform", "Product"],
  ctaLabel: "Explore NextCart →",
  unresolvedNote:
    "NextCart detail page pending migration (legacy link: Gesmio-NextCart-Figma.html)",
} as const;

export const UPCOMING_HEADER = {
  eyebrow: "WHAT'S NEXT",
  title: "More is coming.",
  ctaLabel: "Explore What's Next →",
  unresolvedNote:
    "Upcoming products page pending migration (legacy link: Gesmio-Upcoming-Product-Figma.html)",
} as const;

export const UPCOMING_PRODUCTS: readonly UpcomingProductItem[] = [
  {
    label: "PRODUCT 02",
    title: "Coming Soon.",
    description: "A new digital product is taking shape.",
  },
  {
    label: "PRODUCT 03",
    title: "In Exploration.",
    description: "Ideas are being tested, designed and engineered.",
  },
  {
    label: "PRODUCT 04",
    title: "Classified.",
    description: "Some things are better revealed when they're ready.",
  },
];

export const TECHNOLOGIES: readonly TechnologyItem[] = [
  {
    category: "FRONTEND",
    name: "Next.js",
    stack: "React · TypeScript · CSS Modules",
  },
  {
    category: "BACKEND",
    name: "Java",
    stack: "Spring Boot · REST APIs",
  },
  {
    category: "RUNTIME",
    name: "Node.js",
    stack: "Build Runtime · Tooling · Services",
  },
  {
    category: "DATABASE",
    name: "Data",
    stack: "PostgreSQL · MySQL",
  },
  {
    category: "INFRASTRUCTURE",
    name: "Cloud",
    stack: "Deployment · Containers · Scaling",
  },
  {
    category: "DEVELOPMENT",
    name: "Git",
    stack: "GitHub · Collaboration · CI/CD",
  },
];

export const LABS_CONTENT = {
  eyebrow: "GESMIO LABS",
  headingLine1: "Exploring",
  headingLine2: "what's next.",
  description:
    "Gesmio Labs is where we explore emerging technologies, experimental ideas and potential products before they become part of the Gesmio ecosystem.",
  tags: [
    "Artificial Intelligence",
    "Automation",
    "Cloud",
    "Developer Tools",
    "Data",
    "Web Platforms",
  ],
} as const;

export const STATS: readonly StatItem[] = [
  { value: "01", label: "Featured Product" },
  { value: "∞", label: "Ideas to Explore" },
  { value: "01", label: "Long-Term Vision" },
  { value: "2026", label: "Gesmio Begins" },
];

export const CONTACT_CONTENT = {
  eyebrow: "GET IN TOUCH",
  headingLine1: "Have an idea",
  headingLine2: "worth building?",
  description:
    "Whether you're interested in our products, partnerships or simply want to talk technology, we'd love to hear from you.",
  ctaLabel: "Start a Conversation →",
  emailHref: "mailto:hello@gesmio.com" as const,
} as const;

export const FOOTER_COLUMNS: readonly FooterColumn[] = [
  {
    heading: "PRODUCTS",
    links: [
      { label: "NextCart", href: "#products" },
      { label: "Upcoming Products", href: "#products" },
    ],
  },
  {
    heading: "COMPANY",
    links: [
      { label: "About", href: "#about" },
      { label: "Technology", href: "#technology" },
      { label: "Gesmio Labs", href: "#labs" },
    ],
  },
  {
    heading: "CONNECT",
    links: [
      { label: "Contact", href: "#contact" },
      {
        label: "GitHub",
        unresolvedNote: "GitHub URL not yet provided",
      },
      {
        label: "LinkedIn",
        unresolvedNote: "LinkedIn URL not yet provided",
      },
    ],
  },
];
