import type { Metadata } from "next";

import { cn } from "@/lib/utils";
import { vitrineContent } from "@/content/vitrine";
import { Container } from "@/components/ui/container";
import { Section } from "@/components/ui/section";
import { VitrineCatalog } from "@/components/vitrine/vitrine-catalog";
import { VitrineHero } from "@/components/vitrine/vitrine-hero";
import { poppins } from "@/components/vitrine/font";

const { metadata: meta, catalog } = vitrineContent;
const OG_IMAGE = "/vitrine/preview/pc-have-tech-azul-assinatura.webp";

export const metadata: Metadata = {
  title: meta.title,
  description: meta.description,
  alternates: { canonical: "/vitrine" },
  openGraph: {
    title: meta.title,
    description: meta.description,
    url: "/vitrine",
    images: [{ url: OG_IMAGE, width: 1600, height: 900, alt: "Wallpaper Hyphen Community" }],
  },
  twitter: {
    card: "summary_large_image",
    title: meta.title,
    description: meta.description,
    images: [OG_IMAGE],
  },
};

/**
 * Vitrine: every Hyphen wallpaper in a grid. A card opens the detail, where
 * the background and color can be changed live before downloading the PNG.
 */
export default function VitrinePage() {
  return (
    <div className={cn(poppins.variable, "vitrine-type")}>
      <VitrineHero />
      <Section
        id={catalog.id}
        tone="navy"
        spacing="none"
        aria-label={catalog.title}
        className="bg-midnight pb-section"
      >
        <Container>
          <VitrineCatalog />
        </Container>
      </Section>
    </div>
  );
}
