"use client";

import { useRef, type ElementType, type HTMLAttributes } from "react";
import { gsap, useGSAP } from "@/lib/animations/gsap";
import {
  distance,
  duration,
  ease,
  mediaQueries,
  scroll,
  stagger as staggerPresets,
} from "@/lib/animations/animation-config";

type RevealProps = HTMLAttributes<HTMLElement> & {
  /** Rendered element. Defaults to `div`. */
  as?: ElementType;
  /** Animate direct children one after another instead of the wrapper. */
  stagger?: boolean | number;
  /** Seconds before the entrance starts. */
  delay?: number;
};

/**
 * Standard section-entrance pattern: opacity + translateY only, triggered once
 * by ScrollTrigger.
 *
 * - Content is fully visible in the server HTML; GSAP hides it only after mount,
 *   so nothing is lost if JS fails. Transforms/opacity never affect layout.
 * - With `prefers-reduced-motion: reduce` no tween is created: content just shows.
 * - Elements already in (or above) the viewport at mount are left visible to
 *   avoid a hide-then-show flash; hero intros should use their own timeline.
 */
export function Reveal({
  as: Tag = "div",
  stagger = false,
  delay = 0,
  children,
  ...props
}: RevealProps) {
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const root = ref.current;
      if (!root) return;

      const mm = gsap.matchMedia();
      mm.add(
        { motion: mediaQueries.motion, desktop: mediaQueries.desktop },
        (context) => {
          const { motion, desktop } = context.conditions as {
            motion: boolean;
            desktop: boolean;
          };
          if (!motion) return;

          const alreadyVisible =
            root.getBoundingClientRect().top <
            window.innerHeight * scroll.initialViewportFraction;
          if (alreadyVisible) return;

          const targets = stagger ? Array.from(root.children) : [root];
          if (targets.length === 0) return;

          gsap.from(targets, {
            opacity: 0,
            y: desktop ? distance.md : distance.sm,
            duration: duration.slower,
            ease: ease.outExpo,
            delay,
            stagger:
              typeof stagger === "number"
                ? stagger
                : stagger
                  ? staggerPresets.base
                  : 0,
            clearProps: "opacity,transform",
            scrollTrigger: {
              trigger: root,
              start: scroll.revealStart,
              once: true,
            },
          });
        },
      );

      return () => mm.revert();
    },
    { scope: ref },
  );

  return (
    <Tag ref={ref} {...props}>
      {children}
    </Tag>
  );
}
