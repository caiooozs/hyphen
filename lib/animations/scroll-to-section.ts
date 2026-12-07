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
