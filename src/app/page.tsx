import type { Metadata } from "next";
import { AboutSection } from "@/components/sections/AboutSection";
import { ContactSection } from "@/components/sections/ContactSection";
import { HeroSection } from "@/components/sections/HeroSection";
import { LabsSection } from "@/components/sections/LabsSection";
import { PhilosophySection } from "@/components/sections/PhilosophySection";
import { ProductsSection } from "@/components/sections/ProductsSection";
import { TechnologySection } from "@/components/sections/TechnologySection";
import { VisionSection } from "@/components/sections/VisionSection";

export const metadata: Metadata = {
  title: {
    absolute: "Gesmio — Home",
  },
};

export default function HomePage() {
  return (
    <main id="main-content">
      <HeroSection />
      <AboutSection />
      <ProductsSection />
      <TechnologySection />
      <LabsSection />
      <PhilosophySection />
      <VisionSection />
      <ContactSection />
    </main>
  );
}
