import { eventsContent } from "@/content/home";
import { EventGallery } from "@/components/events/event-gallery";
import { Reveal } from "@/components/motion/reveal";
import { Container } from "@/components/ui/container";
import { Section } from "@/components/ui/section";
import { Heading } from "@/components/ui/typography";

/**
 * "Eventos" (Server Component): photos of events the community took part in,
 * as a collage with the heading in its top-left corner (from `xl`; the
 * heading sits above a plain grid below that). Clicking a photo or "Ver mais
 * fotos" opens the gallery. Only the mosaic and gallery run on the client.
 */
export function Events() {
  const { heading, text, more, gallery, photos, mosaic } = eventsContent;

  return (
    // Same midnight surface as Equipe above (whose card row already ends in
    // generous padding) and Canais below, so the top padding stays short.
    <Section id="eventos" tone="navy" spacing="none" className="bg-midnight pt-10 pb-section-sm">
      <Container>
        {/* From xl: the collage canvas (1390×820, see event-gallery.tsx). */}
        <div className="relative xl:aspect-[139/82]">
          <Reveal className="mb-10 md:mb-14 xl:absolute xl:top-0 xl:left-0 xl:mb-0 xl:flex xl:h-[36.6%] xl:w-[23.74%] xl:flex-col xl:justify-center">
            <Heading as="h2" size="h2" className="font-semibold">
              {heading[0]} <span className="text-highlight xl:block">{heading[1]}</span>
            </Heading>
            <p className="mt-4 max-w-[30ch] text-base leading-relaxed text-muted-foreground md:mt-5 md:text-[1.0625rem]">
              {text}
            </p>
          </Reveal>

          <EventGallery photos={photos} mosaic={mosaic} more={more} labels={gallery} />
        </div>
      </Container>
    </Section>
  );
}
