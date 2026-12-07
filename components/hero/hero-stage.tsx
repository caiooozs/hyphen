"use client";

import { useRef, type ReactNode } from "react";

import { gsap, SplitText, useGSAP } from "@/lib/animations/gsap";
import { ease, mediaQueries } from "@/lib/animations/animation-config";

type Conditions = { motion: boolean; desktop: boolean };

/**
 * Hero choreography. Receives the server-rendered hero as `children` and
 * animates it through `data-*` hooks:
 *
 *  - entrance: headline words, description, CTAs, then the editor window rises
 *    out of the horizon (its story is played by <WindowDemo>);
 *  - scroll-out: the copy block eases up and fades as the window takes over.
 *
 * Transform / opacity only, scoped, built through
 * `gsap.matchMedia()` and reverted on unmount / HMR. With reduced motion no
 * tween exists and everything renders exactly as the server sent it.
 */
export function HeroStage({ children }: { children: ReactNode }) {
  const rootRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const root = rootRef.current;
      if (!root) return;

      const mm = gsap.matchMedia();

      mm.add(
        { motion: mediaQueries.motion, desktop: mediaQueries.desktop },
        (context) => {
          const { motion, desktop } = context.conditions as Conditions;

          if (!motion) {
            root.setAttribute("data-hero-ready", "");
            return;
          }

          const one = (selector: string) =>
            root.querySelector<HTMLElement>(selector);
          const all = (selector: string) =>
            gsap.utils.toArray<HTMLElement>(selector, root);

          const items = all("[data-hero-item]");
          const headline = one("[data-hero-headline]");
          const description = one("[data-hero-description]");
          const ctas = all("[data-hero-cta]");
          const windowEl = one("[data-hero-window]");
          const glow = one("[data-hero-glow]");

          // Initial states, set from JS. The CSS pre-hide (globals.css) has
          // kept the items invisible until now; inline styles take over here.
          gsap.set(items, { opacity: 0 });
          gsap.set([description, ...ctas], { y: 14 });
          if (windowEl) {
            gsap.set(windowEl, {
              y: desktop ? 72 : 40,
              rotateX: desktop ? 10 : 0,
              transformPerspective: 1800,
              transformOrigin: "50% 0%",
            });
          }
          if (glow) gsap.set(glow, { opacity: 0 });
          root.setAttribute("data-hero-ready", "");

          let split: SplitText | undefined;
          let cancelled = false;

          const play = () => {
            if (cancelled || !headline) return;

            split = SplitText.create(headline, { type: "words", aria: "auto" });
            gsap.set(split.words, { yPercent: 35, opacity: 0 });
            gsap.set(headline, { opacity: 1 });

            const tl = gsap.timeline({
              defaults: { ease: ease.outExpo },
              onComplete: () => {
                // Hand the DOM back untouched: real text, no inline styles.
                split?.revert();
                split = undefined;
                gsap.set(items, { clearProps: "opacity,transform" });
              },
            });

            tl.to(
              split.words,
              { yPercent: 0, opacity: 1, duration: 1, stagger: 0.04 },
              0.08,
            )
              .to(description, { opacity: 1, y: 0, duration: 0.9 }, 0.45)
              .to(ctas, { opacity: 1, y: 0, duration: 0.9, stagger: 0.07 }, 0.53);

            if (windowEl) {
              tl.to(
                windowEl,
                { opacity: 1, y: 0, rotateX: 0, duration: 1.6 },
                0.7,
              );
            }
            if (glow) {
              tl.to(glow, { opacity: 1, duration: 2, ease: "power2.out" }, 0.9);
            }
          };

          // Split after fonts settle so word boxes are measured correctly.
          // `context.add` keeps the deferred tweens inside this matchMedia
          // context, so they are reverted with everything else.
          document.fonts.ready.then(() => context.add(play));

          // ---- Scroll-out: the copy yields to the window ----
          gsap.to(one("[data-layer='copy']"), {
            yPercent: desktop ? -12 : -6,
            opacity: 0.25,
            ease: "none",
            scrollTrigger: {
              trigger: root,
              start: "top top",
              end: "+=560",
              scrub: true,
            },
          });

          return () => {
            cancelled = true;
            split?.revert();
          };
        },
      );

      return () => mm.revert();
    },
    { scope: rootRef },
  );

  return (
    <div ref={rootRef} data-hero-root className="relative">
      {children}
    </div>
  );
}
