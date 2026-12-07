import {
  ArrowUpRightIcon,
  HeadsetIcon,
  MapPinIcon,
  MicIcon,
  TrophyIcon,
  type LucideIcon,
} from "lucide-react";

import { aboutContent } from "@/content/home";
import { siteConfig } from "@/config/site";
import { Reveal } from "@/components/motion/reveal";
import { ButtonLink } from "@/components/ui/button-link";
import { Container } from "@/components/ui/container";
import { Section } from "@/components/ui/section";
import { Heading } from "@/components/ui/typography";

const pillarIcons: Record<(typeof aboutContent.pillars)[number]["icon"], LucideIcon> = {
  talks: MicIcon,
  events: MapPinIcon,
  hackathons: TrophyIcon,
  calls: HeadsetIcon,
};

/**
 * "Sobre" (Server Component). Composition from Linear's "about" pattern:
 * heading left, story right; a row of what the community does split by thin
 * rules; then the core belief in a panel that reuses the hero window's
 * surface (navy, hairline border, sky top edge). Continues the hero's
 * midnight canvas so the two read as one surface.
 */
export function About() {
  const { heading, story, pillars, belief } = aboutContent;

  return (
    <Section id="sobre" tone="navy" className="bg-midnight">
      <Container>
        <Reveal className="grid gap-8 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <Heading as="h2" size="h2" className="font-semibold">
              {heading[0]}{" "}
              <span className="text-muted-foreground">{heading[1]}</span>
            </Heading>
          </div>
          <p className="max-w-[44ch] text-base leading-relaxed text-muted-foreground md:text-[1.0625rem] lg:col-span-4 lg:col-start-9">
            {story}
          </p>
        </Reveal>

        <Reveal
          as="ul"
          stagger
          className="mt-16 grid gap-x-8 gap-y-10 sm:grid-cols-2 md:mt-24 lg:grid-cols-4"
        >
          {pillars.map((pillar, i) => {
            const Icon = pillarIcons[pillar.icon];
            return (
              <li key={pillar.title} className="border-t border-foreground/10 pt-6">
                <div className="flex items-center justify-between">
                  <Icon aria-hidden="true" className="size-5 text-highlight" strokeWidth={1.75} />
                  <span className="font-mono text-label text-muted-foreground tabular-nums">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                </div>
                <h3 className="mt-6 text-lg font-semibold">{pillar.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{pillar.text}</p>
              </li>
            );
          })}
        </Reveal>

        <Reveal className="relative mt-16 overflow-hidden rounded-2xl border border-foreground/10 bg-navy/70 shadow-[inset_0_1px_0_rgb(255_255_255/0.06)] md:mt-24">
          <div
            aria-hidden="true"
            className="absolute inset-x-10 top-0 h-px bg-linear-to-r from-transparent via-sky/70 to-transparent"
          />
          <div className="grid gap-8 p-8 md:p-12 lg:grid-cols-12 lg:items-end lg:p-16">
            <p className="text-h1 font-semibold text-balance lg:col-span-7">
              {belief.statement}
            </p>
            <div className="lg:col-span-4 lg:col-start-9">
              <p className="max-w-[40ch] leading-relaxed text-muted-foreground">{belief.text}</p>
              <ButtonLink
                href={siteConfig.cta.href}
                size="lg"
                variant="primary"
                className="mt-8"
              >
                Faça parte da Hyphen
                <ArrowUpRightIcon aria-hidden="true" />
              </ButtonLink>
            </div>
          </div>
        </Reveal>
      </Container>
    </Section>
  );
}
