import type { Metadata, Viewport } from "next";

export const SITE_NAME = "Gesmio";
export const SITE_TITLE = "Gesmio — Software & Digital Products";
export const SITE_DESCRIPTION =
  "Gesmio designs, builds, and operates software products and digital platforms—anchored by HavLook, our live online shopping marketplace.";

export const baseMetadata: Metadata = {
  title: {
    default: SITE_TITLE,
    template: `%s — ${SITE_NAME}`,
  },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  keywords: [
    "Gesmio",
    "Enterprise Technology",
    "Software Products",
    "Digital Platforms",
    "HavLook",
    "Product Engineering",
  ],
  openGraph: {
    type: "website",
    locale: "en_US",
    siteName: SITE_NAME,
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
  },
};

export const baseViewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

export const marketingViewport: Viewport = {
  ...baseViewport,
  themeColor: "#ffffff",
  colorScheme: "light",
};

export const hrmsViewport: Viewport = {
  ...baseViewport,
  themeColor: "#06070a",
  colorScheme: "dark",
};
