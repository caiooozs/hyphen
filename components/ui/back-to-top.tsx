"use client";

import type { MouseEvent, ReactNode } from "react";
import { usePathname } from "next/navigation";

import { mediaQueries } from "@/lib/animations/animation-config";
import { useLenis } from "@/components/providers/smooth-scroll-provider";
import { AnchorLink } from "@/components/ui/anchor-link";

/**
 * "Voltar ao topo". On the homepage it is the hero anchor (`#inicio`); on
 * other routes it scrolls to the top and moves focus to the main content.
 */
export function BackToTop({ className, children }: { className?: string; children: ReactNode }) {
  const pathname = usePathname();
  const smoothScroll = useLenis();

  if (pathname === "/") {
    return (
      <AnchorLink href="#inicio" className={className}>
        {children}
      </AnchorLink>
    );
  }

  function handleClick(event: MouseEvent<HTMLAnchorElement>) {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    const lenis = smoothScroll.instance;
    if (lenis) {
      lenis.scrollTo(0, { force: true });
    } else {
      const reduce = window.matchMedia(mediaQueries.reduceMotion).matches;
      window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
    }
    const main = document.getElementById("conteudo");
    if (main) {
      if (!main.hasAttribute("tabindex")) main.setAttribute("tabindex", "-1");
      main.focus({ preventScroll: true });
    }
  }

  return (
    <a href="#conteudo" onClick={handleClick} className={className}>
      {children}
    </a>
  );
}
