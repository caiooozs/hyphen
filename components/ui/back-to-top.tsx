"use client";

import type { MouseEvent, ReactNode } from "react";
import { usePathname } from "next/navigation";

import { useLenis } from "@/components/providers/smooth-scroll-provider";

/**
 * "Voltar ao topo". On the homepage it links to `/` and smooth-scrolls to
 * the top without adding `#inicio` to the URL; on other routes it scrolls to
 * the top of the current page and moves focus to the main content.
 */
export function BackToTop({ className, children }: { className?: string; children: ReactNode }) {
  const pathname = usePathname();
  const smoothScroll = useLenis();
  const isHome = pathname === "/";

  function handleClick(event: MouseEvent<HTMLAnchorElement>) {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    smoothScroll.scrollToTop({
      clearHash: isHome,
      focusId: isHome ? "inicio" : "conteudo",
    });
  }

  return (
    <a href={isHome ? "/" : "#conteudo"} onClick={handleClick} className={className}>
      {children}
    </a>
  );
}
