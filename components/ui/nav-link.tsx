"use client";

import type { AnchorHTMLAttributes } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import type { NavItem } from "@/types";
import { AnchorLink } from "@/components/ui/anchor-link";

type NavLinkProps = Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href"> & {
  href: NavItem["href"];
};

/**
 * Navigation link that works from any route. Homepage anchors (`#sobre`)
 * smooth-scroll on the homepage and lead back to it (`/#sobre`) elsewhere;
 * routes (`/vitrine`) go through next/link and mark the current page.
 */
export function NavLink({ href, ...props }: NavLinkProps) {
  const pathname = usePathname();

  if (href.startsWith("#")) {
    if (pathname === "/") return <AnchorLink href={href as `#${string}`} {...props} />;
    return <Link href={`/${href}`} {...props} />;
  }

  return <Link href={href} aria-current={pathname === href ? "page" : undefined} {...props} />;
}

/** Where a navigation href points from the current route (for imperative navigation). */
export function resolveNavHref(href: NavItem["href"], pathname: string): string {
  return href.startsWith("#") && pathname !== "/" ? `/${href}` : href;
}
