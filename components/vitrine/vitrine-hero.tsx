import { ArrowDownIcon } from "lucide-react";

import { vitrineContent } from "@/content/vitrine";
import { ButtonLink } from "@/components/ui/button-link";
import { Container } from "@/components/ui/container";
import { Section } from "@/components/ui/section";
import { Heading } from "@/components/ui/typography";
import { HeroShowcase } from "./hero-showcase";

/**
 * Top of /vitrine (Server Component): the pitch on the left, a live showcase
 * of the transformations on the right. Only the showcase runs on the client.
 */
export function VitrineHero() {
  const { heading, text, cta } = vitrineContent.hero;

  return (
    <Section
      id="vitrine"
      tone="navy"
      spacing="none"
      className="overflow-clip bg-midnight pt-[calc(var(--navbar-height)+3rem)] pb-section-sm md:pt-[calc(var(--navbar-height)+5rem)]"
    >
      <div aria-hidden="true" className="hero-horizon pointer-events-none absolute inset-x-0 -top-1/3 -z-10 h-[80%] rotate-180 opacity-60" />
      <Container>
        <div className="grid items-center gap-14 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-16">
          <div>
            <Heading as="h1" size="h2" className="font-semibold">
              {heading[0]} <span className="text-highlight">{heading[1]}</span>
            </Heading>
            <p className="mt-5 max-w-[40ch] text-base text-muted-foreground md:text-lg">{text}</p>

            <ButtonLink href="#wallpapers" variant="primary" className="mt-8">
              {cta}
              <ArrowDownIcon data-icon="inline-end" aria-hidden="true" />
            </ButtonLink>
          </div>

          <HeroShowcase label="Prévia dos wallpapers da Hyphen trocando de fundo e de cor" />
        </div>
      </Container>
    </Section>
  );
}
