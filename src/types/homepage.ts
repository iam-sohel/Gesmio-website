export type SectionId =
  | "home"
  | "about"
  | "products"
  | "capabilities"
  | "evidence"
  | "contact";

export interface NavItem {
  label: string;
  href: `/#${SectionId}`;
  sectionId: SectionId;
}

export interface PrincipleItem {
  index: string;
  title: string;
  description: string;
}

export interface CapabilityItem {
  index: string;
  category: string;
  title: string;
  description: string;
  items: readonly string[];
}

export interface EvidenceItem {
  index: string;
  category: string;
  title: string;
  status: string;
  description: string;
  details: readonly string[];
  linkLabel?: string;
  href?: "/products/havlook" | "https://havlook.com/";
}

export interface FooterLinkItem {
  label: string;
  href:
    | `/#${SectionId}`
    | "/products"
    | "/products/havlook"
    | "https://havlook.com/"
    | "mailto:hello@gesmio.com";
}

export interface FooterColumn {
  heading: string;
  links: readonly FooterLinkItem[];
}
