import { ArrowUpRightIcon } from "lucide-react";

import { heroContent } from "@/content/home";
import { siteConfig } from "@/config/site";
import { ButtonLink } from "@/components/ui/button-link";
import { Container } from "@/components/ui/container";
import { Section } from "@/components/ui/section";
import { HeroBackground } from "./hero-background";
import { HeroStage } from "./hero-stage";
import { HeroWindow } from "./hero-window";
import { WindowDemo } from "./window-demo";

/**
 * Hero (Server Component), composed like the references (Linear, React Bits):
 * a short left-aligned copy block (two-line headline, description + CTAs on
 * one row) and a large product-style window rising out of the fold. Only
 * <HeroStage> (entrance, scroll) and <WindowDemo> (the window's story) run on
 * the client.
 */
export function Hero() {
  return (
    <Section
      id="inicio"
      tone="navy"
      spacing="none"
      className="relative overflow-clip bg-midnight"
    >
      <HeroBackground />
      <HeroStage>
        <Container
          data-layer="copy"
          className="pt-[calc(var(--navbar-height)+3.5rem)] md:pt-[calc(var(--navbar-height)+6.5rem)]"
        >
          <h1
            data-hero-item
            data-hero-headline
            className="text-hero font-semibold text-balance"
          >
            {heroContent.headline.map((part, i) => (
              <span key={i}>
                <span
                  className={"emphasis" in part && part.emphasis ? "text-highlight" : undefined}
                >
                  {part.text}
                </span>
                {"breakAfter" in part && part.breakAfter && (
                  <>
                    {" "}
                    <br className="hidden lg:inline" />
                  </>
                )}
              </span>
            ))}
          </h1>

          <div className="mt-8 grid gap-8 md:mt-10 lg:grid-cols-12 lg:items-end">
            <p
              data-hero-item
              data-hero-description
              className="max-w-[44ch] text-base leading-relaxed text-muted-foreground md:text-[1.0625rem] lg:col-span-5 lg:col-start-8 lg:row-start-1"
            >
              {heroContent.description}
            </p>

            <div className="flex flex-col gap-3 sm:flex-row lg:col-span-6 lg:row-start-1">
              <div data-hero-item data-hero-cta className="flex">
                <ButtonLink
                  href={siteConfig.cta.href}
                  size="lg"
                  variant="primary"
                  className="flex-1 sm:flex-none"
                >
                  {heroContent.primaryCtaLabel}
                  <ArrowUpRightIcon aria-hidden="true" />
                </ButtonLink>
              </div>
              <div data-hero-item data-hero-cta className="flex">
                <ButtonLink
                  href={heroContent.secondaryCta.href}
                  size="lg"
                  variant="glass"
                  className="flex-1 sm:flex-none"
                >
                  {heroContent.secondaryCta.label}
                </ButtonLink>
              </div>
            </div>
          </div>
        </Container>

        <Container className="mt-14 md:mt-20 lg:mt-24">
          <div data-hero-item data-hero-window aria-hidden="true" className="relative">
            <div
              data-hero-glow
              className="hero-horizon pointer-events-none absolute inset-x-[-10%] bottom-full h-72"
            />
            {/* Fixed height + fade: the window is cut by the section edge. */}
            <div className="relative h-[28rem] [mask-image:linear-gradient(to_bottom,black_75%,transparent)] md:h-[32rem] lg:h-[34rem]">
              <WindowDemo>
                <HeroWindow />
              </WindowDemo>
            </div>
          </div>
        </Container>
      </HeroStage>
    </Section>
  );
}
