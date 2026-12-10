"use client";

import type { AnchorHTMLAttributes, MouseEvent } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import type { NavItem } from "@/types";
import { useLenis } from "@/components/providers/smooth-scroll-provider";
import { AnchorLink } from "@/components/ui/anchor-link";

type NavLinkProps = Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href"> & {
  href: NavItem["href"];
};

/**
 * Navigation link that works from any route. Homepage anchors (`#sobre`)
 * smooth-scroll on the homepage and lead back to it (`/#sobre`) elsewhere;
 * routes (`/` and `/vitrine`) go through next/link and mark the current page.
 * Clicking `/` while already on `/` smooth-scrolls to the top without `#inicio`.
 */
export function NavLink({ href, onClick, ...props }: NavLinkProps) {
  const pathname = usePathname();
  const smoothScroll = useLenis();

  if (href.startsWith("#")) {
    if (pathname === "/") return <AnchorLink href={href as `#${string}`} onClick={onClick} {...props} />;
    return <Link href={`/${href}`} onClick={onClick} {...props} />;
  }

  function handleClick(event: MouseEvent<HTMLAnchorElement>) {
    onClick?.(event);
    if (
      href !== "/" ||
      pathname !== "/" ||
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    ) {
      return;
    }
    event.preventDefault();
    smoothScroll.scrollToTop({ clearHash: true, focusId: "inicio" });
  }

  return (
    <Link
      href={href}
      aria-current={pathname === href ? "page" : undefined}
      onClick={handleClick}
      {...props}
    />
  );
}

/** Where a navigation href points from the current route (for imperative navigation). */
export function resolveNavHref(href: NavItem["href"], pathname: string): string {
  return href.startsWith("#") && pathname !== "/" ? `/${href}` : href;
}
