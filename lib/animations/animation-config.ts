/**
 * Motion constants for GSAP. These mirror the CSS tokens in app/globals.css
 * (`--duration-*`, `--ease-*`) so CSS transitions and GSAP tweens feel the same.
 * Durations are in seconds, distances in pixels.
 */
export const duration = {
  fast: 0.15,
  base: 0.3,
  slow: 0.6,
  slower: 0.9,
} as const;

export const ease = {
  /** ≈ --ease-out-expo */
  outExpo: "expo.out",
  /** ≈ --ease-out-quart */
  outQuart: "power4.out",
  /** ≈ --ease-in-out-quart */
  inOutQuart: "power4.inOut",
} as const;

export const stagger = {
  tight: 0.05,
  base: 0.09,
  loose: 0.16,
} as const;

export const distance = {
  sm: 16,
  md: 32,
  lg: 64,
} as const;

export const scroll = {
  /** ScrollTrigger start: element top reaches 85% of the viewport height. */
  revealStart: "top 85%",
  /** Elements whose top is above this fraction of the viewport at mount are left untouched. */
  initialViewportFraction: 0.9,
} as const;

/** Media conditions for `gsap.matchMedia()` — never use JS media-query hooks for animation. */
export const mediaQueries = {
  motion: "(prefers-reduced-motion: no-preference)",
  reduceMotion: "(prefers-reduced-motion: reduce)",
  desktop: "(min-width: 768px)",
  finePointer: "(hover: hover) and (pointer: fine)",
} as const;
