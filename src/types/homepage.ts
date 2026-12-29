export type SectionId = "home" | "about" | "products" | "technology" | "labs" | "philosophy" | "vision" | "contact";

export interface NavItem {
  label: string;
  href: `#${SectionId}`;
  sectionId: SectionId;
}

export interface ServiceItem { number: string; title: string; description: string; }
export interface UpcomingProductItem { label: string; title: string; description: string; }
export interface TechnologyItem { category: string; name: string; stack: string; }
export interface StatItem { value: string; label: string; }

export interface FooterLinkItem {
  label: string;
  href?: `#${SectionId}` | "/products" | "/products/havlook" | "https://havlook.com/" | "https://github.com/iam-sohel" | "https://www.linkedin.com/in/shaik-sohel-43929234a/";
  unresolvedNote?: string;
}

export interface FooterColumn { heading: string; links: readonly FooterLinkItem[]; }
