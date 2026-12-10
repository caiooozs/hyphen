import type Lenis from "lenis";
import { mediaQueries } from "./animation-config";

/**
 * Scrolls to the section with the given id (`"sobre"` or `"#sobre"`).
 *
 * The offset for the fixed navbar comes from the target's own `scroll-margin-top`
 * (set by the `Section` primitive from `--navbar-offset`). Both Lenis (1.3+ reads
 * scroll-margin for element targets) and the native fallback (`scrollIntoView`)
 * honor it, so they land in the same place. Do not add a manual offset.
 *
 * Returns `false` when no element matches.
 */
export function scrollToSection(
  lenis: Lenis | null,
  target: string,
  { updateHash = true }: { updateHash?: boolean } = {},
): boolean {
  const id = target.startsWith("#") ? target.slice(1) : target;
  const element = id ? document.getElementById(id) : null;
  if (!element) return false;

  const prefersReducedMotion = window.matchMedia(
    mediaQueries.reduceMotion,
  ).matches;

  if (lenis) {
    // `force` lets us scroll even if Lenis was stopped (e.g. menu closing).
    lenis.scrollTo(element, { force: true });
  } else {
    element.scrollIntoView({
      behavior: prefersReducedMotion ? "auto" : "smooth",
      block: "start",
    });
  }

  if (updateHash && window.location.hash !== `#${id}`) {
    window.history.pushState(null, "", `#${id}`);
  }

  // Move keyboard/screen-reader context to the section without scrolling again.
  if (!element.hasAttribute("tabindex")) element.setAttribute("tabindex", "-1");
  element.focus({ preventScroll: true });

  return true;
}

/**
 * Scrolls to the very top of the page (0), optionally clearing any URL hash
 * back to the clean path and moving focus to `focusId`.
 */
export function scrollToTop(
  lenis: Lenis | null,
  { clearHash = false, focusId = "conteudo" }: { clearHash?: boolean; focusId?: string } = {},
): void {
  const prefersReducedMotion = window.matchMedia(
    mediaQueries.reduceMotion,
  ).matches;

  if (lenis) {
    lenis.scrollTo(0, { force: true });
  } else {
    window.scrollTo({
      top: 0,
      behavior: prefersReducedMotion ? "auto" : "smooth",
    });
  }

  if (clearHash && window.location.hash) {
    window.history.pushState(
      null,
      "",
      `${window.location.pathname}${window.location.search}`,
    );
  }

  const target = document.getElementById(focusId);
  if (target) {
    if (!target.hasAttribute("tabindex")) target.setAttribute("tabindex", "-1");
    target.focus({ preventScroll: true });
  }
}
