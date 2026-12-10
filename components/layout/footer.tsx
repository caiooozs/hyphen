import { ArrowUpIcon, ArrowUpRightIcon } from "lucide-react";

import { footerContent } from "@/content/home";
import { navigation } from "@/config/navigation";
import { siteConfig } from "@/config/site";
import { getVisibleSocialLinks } from "@/config/social";
import { BrandMark, brandLockup } from "@/components/brand/brand-mark";
import { SocialIcon } from "@/components/brand/social-icon";
import { BackToTop } from "@/components/ui/back-to-top";
import { NavLink } from "@/components/ui/nav-link";
import { ButtonLink } from "@/components/ui/button-link";
import { Container } from "@/components/ui/container";

const LINK =
  "inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors duration-(--duration-fast) hover:text-foreground";

/**
 * Site footer (Server Component). Same midnight surface as "Canais" above
 * it, so the channels flow into it; a hairline marks the seam. Ends on the
 * wordmark at a large size, cropped by the page's bottom edge.
 */
export function Footer() {
  const channels = getVisibleSocialLinks();

  return (
    <footer data-tone="navy" className="relative overflow-clip bg-midnight text-foreground">
      <Container>
        <div className="grid grid-cols-2 gap-x-6 gap-y-12 border-t border-foreground/10 pt-12 md:grid-cols-12 md:gap-8 md:pt-16">
          <div className="col-span-2 md:col-span-5">
            <BrandMark />
            <p className="mt-5 max-w-[36ch] text-sm leading-relaxed text-muted-foreground">
              {footerContent.tagline}
            </p>
            <ButtonLink href={siteConfig.cta.href} variant="primary" size="sm" className="mt-6">
              {siteConfig.cta.label}
              <ArrowUpRightIcon aria-hidden="true" />
            </ButtonLink>
          </div>

          <nav aria-label="Rodapé" className="md:col-span-3 md:col-start-7">
            <p className="font-mono text-label text-foreground/50 uppercase">
              {footerContent.navigationTitle}
            </p>
            <ul className="mt-4 flex flex-col gap-3">
              {navigation.map((item) => (
                <li key={item.href}>
                  <NavLink href={item.href} className={LINK}>
                    {item.label}
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>

          <div className="md:col-span-3">
            <p className="font-mono text-label text-foreground/50 uppercase">
              {footerContent.channelsTitle}
            </p>
            <ul className="mt-4 flex flex-col gap-3">
              {channels.map((channel) => (
                <li key={channel.id}>
                  <a href={channel.href} target="_blank" rel="noopener noreferrer" className={LINK}>
                    <SocialIcon platform={channel.id} className="size-4" />
                    {channel.label}
                    <span className="sr-only"> (abre em nova aba)</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-16 flex flex-col-reverse gap-4 border-t border-foreground/10 py-8 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <p>© {footerContent.legal}</p>
          <BackToTop className={LINK}>
            {footerContent.backToTop}
            <ArrowUpIcon aria-hidden="true" className="size-4" />
          </BackToTop>
        </div>
      </Container>

      <p
        aria-hidden="true"
        className="pointer-events-none -mb-[0.3em] text-center font-brand text-[clamp(5rem,24vw,22rem)] leading-[0.8] text-foreground/[0.04] select-none"
      >
        {brandLockup.wordmark}
      </p>
    </footer>
  );
}
