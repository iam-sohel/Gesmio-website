import type { Metadata } from "next";
import { AboutSection } from "@/components/sections/AboutSection";
import { CapabilitiesSection } from "@/components/sections/CapabilitiesSection";
import { ContactSection } from "@/components/sections/ContactSection";
import { EvidenceSection } from "@/components/sections/EvidenceSection";
import { HeroSection } from "@/components/sections/HeroSection";
import { ProductsSection } from "@/components/sections/ProductsSection";

export const metadata: Metadata = {
  title: {
    absolute: "Gesmio — Software & Digital Products",
  },
};

export default function HomePage() {
  return (
    <main id="main-content">
      <HeroSection />
      <AboutSection />
      <ProductsSection />
      <CapabilitiesSection />
      <EvidenceSection />
      <ContactSection />
    </main>
  );
}
