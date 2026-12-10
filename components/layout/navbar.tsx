"use client";

import {
  useEffect,
  useRef,
  useState,
  type MouseEvent as ReactMouseEvent,
} from "react";
import { usePathname, useRouter } from "next/navigation";
import { MenuIcon } from "lucide-react";

import { cn } from "@/lib/utils";
import { siteConfig } from "@/config/site";
import { navigation } from "@/config/navigation";
import { getVisibleSocialLinks } from "@/config/social";
import { useLenis } from "@/components/providers/smooth-scroll-provider";
import type { NavItem } from "@/types";
import { NavLink, resolveNavHref } from "@/components/ui/nav-link";
import { BrandMark } from "@/components/brand/brand-mark";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ButtonLink } from "@/components/ui/button-link";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
} from "@/components/ui/sheet";

/** Scroll distance (px) after which the bar switches to its solid state. */
const SCROLL_THRESHOLD = 32;
const MOBILE_MENU_ID = "mobile-menu";

/**
 * Width from which the links fit in the bar (Tailwind's `lg`); below it they
 * live in the menu panel. Must match the `lg:` classes on the nav and toggle.
 */
const NAV_LINKS_QUERY = "(min-width: 1024px)";

/**
 * Floating glass navbar (reference: kcarrasco.com): a pill held a few pixels
 * off the top, translucent midnight with a backdrop blur and a hairline
 * border. It always uses the `navy` tone; after the threshold the glass gets
 * denser so it stays legible over light sections.
 */
export function Navbar() {
  const smoothScroll = useLenis();
  const pathname = usePathname();
  const router = useRouter();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const sentinelRef = useRef<HTMLDivElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const pendingTarget = useRef<NavItem["href"] | null>(null);

  // A sentinel at the top of the page is observed instead of listening to
  // scroll: the callback fires only when it enters/leaves the viewport, so state
  // changes exactly once per threshold crossing (no re-render per frame).
  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel) return;
    const observer = new IntersectionObserver(([entry]) =>
      setScrolled(!entry.isIntersecting),
    );
    observer.observe(sentinel);
    return () => observer.disconnect();
  }, []);

  // Lock page scroll while the menu is open. Base UI locks native overflow;
  // Lenis has to be stopped separately.
  useEffect(() => {
    if (!menuOpen) return;
    smoothScroll.stop();
    return () => smoothScroll.start();
  }, [menuOpen, smoothScroll]);

  // The toggle is hidden from `lg` up; close the panel if the viewport grows.
  useEffect(() => {
    const query = window.matchMedia(NAV_LINKS_QUERY);
    const onChange = (event: MediaQueryListEvent) => {
      if (event.matches) setMenuOpen(false);
    };
    query.addEventListener("change", onChange);
    return () => query.removeEventListener("change", onChange);
  }, []);

  function handleMobileLinkClick(
    event: ReactMouseEvent<HTMLAnchorElement>,
    href: NavItem["href"],
  ) {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    // Scroll (or navigate) only after the panel finished closing, so its
    // scroll lock cannot fight the programmatic scroll.
    event.preventDefault();
    pendingTarget.current = href;
    setMenuOpen(false);
  }

  function handleMenuOpenChangeComplete(open: boolean) {
    if (open) return;
    const target = pendingTarget.current;
    pendingTarget.current = null;
    if (!target) {
      toggleRef.current?.focus();
    } else if (target === "/" && pathname === "/") {
      smoothScroll.scrollToTop({ clearHash: true, focusId: "inicio" });
    } else if (target.startsWith("#") && pathname === "/") {
      smoothScroll.scrollToSection(target);
    } else if (target !== pathname) {
      router.push(resolveNavHref(target, pathname));
    }
  }

  const socials = getVisibleSocialLinks();

  return (
    <>
      <div
        ref={sentinelRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0"
        style={{ height: SCROLL_THRESHOLD }}
      />
      <header
        data-site-header
        data-tone="navy"
        data-scrolled={scrolled}
        className="pointer-events-none fixed inset-x-0 top-2 z-40 px-3 md:top-3 md:px-gutter"
      >
        <div
          className={cn(
            "pointer-events-auto mx-auto flex h-14 w-full max-w-[75rem] items-center justify-between gap-6 rounded-full border border-foreground/10 pr-2 pl-5 text-foreground backdrop-blur-[15px] backdrop-saturate-150 md:h-15 md:pl-7",
            "transition-[background-color,box-shadow] duration-(--duration-base) ease-out-quart",
            scrolled
              ? "bg-midnight/75 shadow-[inset_0_1px_0_rgb(255_255_255/0.06),0_12px_32px_-12px_rgb(2_6_23/0.55)]"
              : "bg-midnight/40 shadow-[inset_0_1px_0_rgb(255_255_255/0.06),0_4px_6px_rgb(2_6_23/0.1)]",
          )}
        >
          <NavLink
            href="/"
            aria-label={`Voltar ao início, ${siteConfig.name}`}
            className="-mx-2 flex min-h-11 items-center px-2"
          >
            <BrandMark />
          </NavLink>

          <nav aria-label="Principal" className="hidden lg:block">
            <ul className="flex items-center gap-7 xl:gap-8">
              {navigation.map((item) => (
                <li key={item.href}>
                  {item.highlight ? (
                    <NavLink
                      href={item.href}
                      className="vitrine-nav-link flex h-9 items-center rounded-full px-4 text-sm font-semibold tracking-[-0.01em] text-off-white"
                    >
                      <span className="relative z-10">{item.label}</span>
                    </NavLink>
                  ) : (
                    <NavLink
                      href={item.href}
                      className="flex min-h-11 items-center text-sm font-medium text-foreground/70 transition-colors duration-(--duration-fast) hover:text-foreground"
                    >
                      {item.label}
                    </NavLink>
                  )}
                </li>
              ))}
            </ul>
          </nav>

          <div className="flex items-center gap-3">
            <ButtonLink
              href={siteConfig.cta.href}
              variant="primary"
              size="sm"
              className="hidden h-10 px-5 md:inline-flex"
            >
              {siteConfig.cta.label}
            </ButtonLink>

            <Button
              ref={toggleRef}
              variant="glass"
              size="icon"
              className="size-10 lg:hidden"
              aria-label="Abrir menu"
              aria-expanded={menuOpen}
              aria-controls={MOBILE_MENU_ID}
              onClick={() => setMenuOpen(true)}
            >
              <MenuIcon aria-hidden="true" />
            </Button>
          </div>
        </div>
      </header>

      <Sheet
        open={menuOpen}
        onOpenChange={setMenuOpen}
        onOpenChangeComplete={handleMenuOpenChangeComplete}
      >
        <SheetContent
          id={MOBILE_MENU_ID}
          data-tone="navy"
          data-lenis-prevent
          side="right"
          className="gap-0 border-border bg-background text-foreground data-[side=right]:w-full"
        >
          <div className="flex h-(--navbar-height) items-center px-gutter">
            <SheetTitle className="sr-only">Menu de navegação</SheetTitle>
            <SheetDescription className="sr-only">
              Links para as seções da página e para entrar na comunidade.
            </SheetDescription>
            <BrandMark />
          </div>

          <nav aria-label="Principal (mobile)" className="flex-1 px-gutter py-6">
            <ul className="flex flex-col">
              {navigation.map((item, index) => (
                <li key={item.href} className="border-b border-border">
                  <a
                    href={resolveNavHref(item.href, pathname)}
                    aria-current={item.href === pathname ? "page" : undefined}
                    onClick={(event) => handleMobileLinkClick(event, item.href)}
                    className="flex min-h-14 items-baseline gap-4 py-3 text-h3 font-bold"
                  >
                    <span className="font-mono text-label font-medium text-highlight tabular-nums">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    {item.highlight ? (
                      <span className="flex items-center gap-3">
                        <span className="bg-linear-to-r from-off-white via-sky to-electric-soft bg-clip-text text-transparent">
                          {item.label}
                        </span>
                        <Badge variant="on-dark" className="self-center border-sky/40 text-sky">
                          Novo
                        </Badge>
                      </span>
                    ) : (
                      item.label
                    )}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="flex flex-col gap-6 px-gutter pb-8">
            <ButtonLink href={siteConfig.cta.href} size="lg" variant="primary">
              {siteConfig.cta.label}
            </ButtonLink>
            {socials.length > 0 && (
              <ul className="flex flex-wrap gap-x-6 gap-y-1">
                {socials.map((social) => (
                  <li key={social.id}>
                    <a
                      href={social.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-11 items-center font-mono text-label text-muted-foreground uppercase hover:text-foreground"
                    >
                      {social.label}
                      <span className="sr-only"> (abre em nova aba)</span>
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </SheetContent>
      </Sheet>
    </>
  );
}
