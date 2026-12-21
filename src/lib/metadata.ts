import type { Metadata, Viewport } from "next";

export const SITE_NAME = "Gesmio";
export const SITE_TITLE = "Gesmio — Software, Products & Innovation";
export const SITE_DESCRIPTION =
  "Gesmio is a software product company building modern digital experiences, platforms and products for the world ahead.";

export const baseMetadata: Metadata = {
  title: {
    default: SITE_TITLE,
    template: `%s — ${SITE_NAME}`,
  },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  keywords: [
    "Gesmio",
    "Software Products",
    "Digital Experiences",
    "NextCart",
    "Gesmio Labs",
  ],
  openGraph: {
    type: "website",
    locale: "en_US",
    siteName: SITE_NAME,
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
  },
  twitter: {
    card: "summary",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
  },
};

export const baseViewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#06070a",
  colorScheme: "dark",
};
