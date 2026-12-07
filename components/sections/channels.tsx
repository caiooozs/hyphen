import { ArrowUpRightIcon } from "lucide-react";

import { channelsContent } from "@/content/home";
import { getSocialHref } from "@/config/social";
import { SocialIcon } from "@/components/brand/social-icon";
import { Reveal } from "@/components/motion/reveal";
import { SpecularLight } from "@/components/motion/specular-light";
import { Container } from "@/components/ui/container";
import { Section } from "@/components/ui/section";
import { Heading } from "@/components/ui/typography";

/**
 * "Canais" (Server Component): the three official channels as large
 * Specular links (the site's button pattern, scaled up into rows), heading
 * on the left. Shares the footer's midnight surface, so the page closes on
 * one continuous block. Channels without a URL are not rendered.
 */
export function Channels() {
  const { heading, text, channels, linktree } = channelsContent;
  const linktreeHref = getSocialHref("linktree");

  return (
    // Same surface as Equipe above, so a full top padding would double the gap.
    <Section id="canais" tone="navy" spacing="none" className="bg-midnight pt-section-sm pb-16 md:pb-24">
      <Container className="grid gap-12 lg:grid-cols-12 lg:gap-8">
        <Reveal className="lg:col-span-5">
          <Heading as="h2" size="h2" className="font-semibold text-balance">
            {heading[0]} <span className="text-muted-foreground">{heading[1]}</span>
          </Heading>
          <p className="mt-6 max-w-[40ch] text-base leading-relaxed text-muted-foreground md:text-[1.0625rem]">
            {text}
          </p>
          {linktreeHref && (
            <a
              href={linktreeHref}
              target="_blank"
              rel="noopener noreferrer"
              className="group mt-8 inline-flex items-center gap-2 text-sm font-medium text-highlight underline-offset-4 hover:underline"
            >
              <SocialIcon platform="linktree" className="size-4" />
              {linktree}
              <ArrowUpRightIcon
                aria-hidden="true"
                className="size-4 transition-transform duration-(--duration-fast) group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              />
              <span className="sr-only"> (abre em nova aba)</span>
            </a>
          )}
        </Reveal>

        <Reveal as="ul" stagger className="flex flex-col gap-3 lg:col-span-7">
          {channels.map((channel) => {
            const href = getSocialHref(channel.id);
            if (!href) return null;
            return (
              <li key={channel.id}>
                <a
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="specular group grid grid-cols-[auto_1fr_auto] items-center gap-4 rounded-2xl bg-off-white/[0.03] p-4 transition-colors duration-(--duration-fast) outline-none hover:bg-off-white/[0.06] focus-visible:ring-3 focus-visible:ring-ring/50 sm:gap-5 sm:p-6"
                >
                  <span className="grid size-12 place-items-center rounded-xl bg-sky/10 text-sky ring-1 ring-sky/20 sm:size-14">
                    <SocialIcon platform={channel.id} className="size-6 sm:size-7" />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-lg font-semibold sm:text-xl">{channel.name}</span>
                    <span className="mt-1 block text-sm leading-relaxed text-muted-foreground">
                      {channel.description}
                    </span>
                  </span>
                  <span className="flex items-center gap-2 text-sm font-medium text-highlight">
                    <span className="hidden md:inline">{channel.action}</span>
                    <ArrowUpRightIcon
                      aria-hidden="true"
                      className="size-5 transition-transform duration-(--duration-fast) group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    />
                  </span>
                  <span className="sr-only"> (abre em nova aba)</span>
                  <SpecularLight />
                </a>
              </li>
            );
          })}
        </Reveal>
      </Container>
    </Section>
  );
}
