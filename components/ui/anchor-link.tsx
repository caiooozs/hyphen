"use client";

import type { AnchorHTMLAttributes, MouseEvent } from "react";
import { useLenis } from "@/components/providers/smooth-scroll-provider";

type AnchorLinkProps = Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href"> & {
  href: `#${string}`;
};

/**
 * In-page anchor that scrolls through the shared Lenis instance (or natively
 * without it), offset for the fixed navbar. Falls back to the browser's default
 * jump if the target does not exist, and never hijacks modified clicks.
 */
export function AnchorLink({ href, onClick, children, ...props }: AnchorLinkProps) {
  const smoothScroll = useLenis();

  function handleClick(event: MouseEvent<HTMLAnchorElement>) {
    onClick?.(event);
    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    ) {
      return;
    }
    if (smoothScroll.scrollToSection(href)) event.preventDefault();
  }

  return (
    <a href={href} onClick={handleClick} {...props}>
      {children}
    </a>
  );
}
