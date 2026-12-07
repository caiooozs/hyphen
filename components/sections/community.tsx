import { communityContent } from "@/content/home";
import { Globe, GlobeLabel } from "@/components/community/globe";
import { Reveal } from "@/components/motion/reveal";
import { Container } from "@/components/ui/container";
import { Section } from "@/components/ui/section";
import { Heading } from "@/components/ui/typography";

/**
 * "Comunidade" (Server Component). Copy centered above a large globe that
 * rises out of the section's bottom edge, like the hero window rises out of
 * the fold: only its upper part shows, fading into the next section. Recife
 * is marked where the community started, and pulses leave it for the rest
 * of the world (the ambition, not member locations). Only <Globe> runs on
 * the client.
 */
const ELECTRIC: [number, number, number] = [37 / 255, 99 / 255, 235 / 255];

export function Community() {
  const { heading, text, origin, destinations } = communityContent;

  return (
    <Section id="comunidade" tone="light" spacing="none" className="overflow-clip pt-section">
      <Container>
        <Reveal className="mx-auto flex max-w-3xl flex-col items-center text-center">
          <Heading as="h2" size="h2" className="font-semibold text-balance">
            {heading[0]} <span className="text-muted-foreground">{heading[1]}</span>
          </Heading>
          <p className="mt-6 max-w-[52ch] text-base leading-relaxed text-pretty text-muted-foreground md:text-[1.0625rem]">
            {text}
          </p>
        </Reveal>
      </Container>

      {/* Horizon crop: the globe is wider than the screen on mobile and only
          its top ~70% shows; the mask fades the cut. The canvas has a margin
          around the sphere (~10% a side), hence the negative top margin. */}
      <Reveal className="relative mt-2 h-[calc(var(--globe)*0.7)] [--globe:min(64rem,140vw)] [mask-image:linear-gradient(to_bottom,black_70%,transparent)] md:-mt-6">
        <div
          aria-hidden="true"
          className="absolute top-[8%] left-1/2 aspect-square w-[calc(var(--globe)*0.9)] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,color-mix(in_oklab,var(--color-ice)_80%,transparent),transparent)]"
        />
        <Globe
          focus={origin.location}
          className="absolute top-0 left-1/2 w-(--globe) -translate-x-1/2"
          markers={[{ id: origin.id, location: [...origin.location], size: 0.035 }]}
          flights={{ from: origin.location, to: destinations, stillColor: [0.62, 0.74, 0.97] }}
          options={{
            theta: -0.4,
            mapSamples: 28000,
            mapBrightness: 1.2,
            diffuse: 0.4,
            baseColor: [0.93, 0.96, 1],
            glowColor: [219 / 255, 234 / 255, 254 / 255],
            markerColor: ELECTRIC,
            markerElevation: 0.01,
            arcColor: ELECTRIC,
            arcWidth: 1.1,
            arcHeight: 0.3,
          }}
        >
          {/* One solid box, so the pulses read as passing behind it. */}
          <GlobeLabel
            id={origin.id}
            className="mb-3 flex flex-col items-center gap-0.5 rounded-xl border border-navy/10 bg-off-white/90 px-3 py-2 shadow-[0_8px_24px_-12px_rgb(11_27_58/0.35)] backdrop-blur-sm"
          >
            <span className="flex items-center gap-2 font-mono text-label text-ink uppercase">
              <span className="relative flex size-2">
                <span className="absolute inset-0 animate-ping rounded-full bg-electric/60 motion-reduce:hidden" />
                <span className="relative size-2 rounded-full bg-electric" />
              </span>
              {origin.label}
            </span>
            <span className="text-xs whitespace-nowrap text-muted-foreground">{origin.note}</span>
          </GlobeLabel>
        </Globe>
      </Reveal>
    </Section>
  );
}
