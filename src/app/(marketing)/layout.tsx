import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import { marketingViewport } from "@/lib/metadata";
import "@/styles/corporate-tokens.css";

export const viewport: Viewport = marketingViewport;

export const metadata: Metadata = {
  openGraph: {
    images: [
      {
        url: "/brand/gesmio-og-image.png",
        width: 1200,
        height: 630,
        alt: "Gesmio — Enterprise Technology",
      },
    ],
  },
  twitter: {
    images: ["/brand/gesmio-og-image.png"],
  },
};

export default function MarketingLayout({ children }: { children: ReactNode }) {
  return (
    <div className="corporate-root">
      <Navbar />
      {children}
      <Footer />
    </div>
  );
}
