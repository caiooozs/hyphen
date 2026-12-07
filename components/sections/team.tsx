import { teamContent } from "@/content/home";
import { SocialIcon } from "@/components/brand/social-icon";
import { Reveal } from "@/components/motion/reveal";
import ProfileCard from "@/components/team/profile-card";
import { Container } from "@/components/ui/container";
import { Section } from "@/components/ui/section";
import { Heading } from "@/components/ui/typography";

/** Card widths (vw) per breakpoint, for next/image `sizes` (scaled by zoom). */
const CARD_VW = { xl: 17, lg: 28, sm: 44, base: 72 } as const;

/**
 * "Equipe" (Server Component). Same header as Sobre (heading left, text
 * right), then the team as React Bits Profile Cards: one row of five from
 * 1280px, staggered like a hand of cards; a swipeable row with the next card
 * peeking below that. Only the cards run on the client.
 */
export function Team() {
  const { heading, text, upcoming, members } = teamContent;

  return (
    <Section id="equipe" tone="navy" className="overflow-clip bg-midnight">
      <Container>
        <Reveal className="grid gap-8 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <Heading as="h2" size="h2" className="font-semibold text-balance">
              {heading[0]} <span className="text-muted-foreground">{heading[1]}</span>
            </Heading>
          </div>
          <p className="max-w-[44ch] text-base leading-relaxed text-muted-foreground md:text-[1.0625rem] lg:col-span-4 lg:col-start-9">
            {text}
          </p>
        </Reveal>

        <Reveal
          as="ul"
          stagger
          aria-label="Membros da equipe"
          className="-mx-gutter mt-14 flex snap-x snap-mandatory scroll-px-gutter gap-4 overflow-x-auto px-gutter pt-2 pb-8 [scrollbar-width:none] md:mt-20 xl:mx-0 xl:grid xl:grid-cols-5 xl:gap-5 xl:overflow-visible xl:px-0 xl:pt-0 xl:pb-12 [&::-webkit-scrollbar]:hidden"
        >
          {members.map((member, i) => {
            const zoom = member.photo?.zoom ?? 1;
            const vw = (base: number) => `${Math.round(base * zoom)}vw`;
            const sizes = `(min-width: 1280px) ${vw(CARD_VW.xl)}, (min-width: 1024px) ${vw(CARD_VW.lg)}, (min-width: 640px) ${vw(CARD_VW.sm)}, ${vw(CARD_VW.base)}`;

            return (
              <li
                key={member.photo?.src ?? `upcoming-${i}`}
                className="w-[72vw] max-w-80 shrink-0 snap-start sm:w-[44vw] lg:w-[28vw] xl:w-auto xl:max-w-none xl:even:translate-y-12"
              >
                <ProfileCard
                  photo={member.photo}
                  name={member.name ?? upcoming.name}
                  title={member.role ?? upcoming.role}
                  link={
                    member.linkedin
                      ? {
                          href: member.linkedin,
                          label: "LinkedIn",
                          icon: <SocialIcon platform="linkedin" className="size-4" />,
                          ariaLabel: `LinkedIn de ${member.name} (abre em nova aba)`,
                        }
                      : undefined
                  }
                  sizes={sizes}
                  introDelay={i * 0.12}
                  placeholder={<UpcomingTile />}
                />
              </li>
            );
          })}
        </Reveal>
      </Container>
    </Section>
  );
}

/** Tile for a member whose photo is still to come: the brand's hyphen. */
function UpcomingTile() {
  return (
    <div
      aria-hidden="true"
      className="absolute inset-0 grid place-items-center bg-[radial-gradient(70%_60%_at_50%_38%,rgb(56_189_248/0.14),transparent_70%)]"
    >
      <div className="-mt-10 grid size-20 place-items-center rounded-full border border-dashed border-off-white/20">
        <span className="font-brand text-3xl leading-none text-sky/80">-</span>
      </div>
    </div>
  );
}
