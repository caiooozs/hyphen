"use client";

import dynamic from "next/dynamic";

// The shader code (~40KB) loads in its own chunk, off the hero's critical path.
const GhostFibers = dynamic(() => import("@/components/backgrounds/ghost-fibers"), {
  ssr: false,
});

/**
 * Hero background: Ghost Fibers (React Bits) as fine continuous fibers in the
 * brand blues, kept quiet: slow, no dust, no sparkle, no mouse reaction. The
 * ribbons sweep up from behind the editor window toward the empty space to
 * the right of the headline; the mask keeps the headline area clean.
 *
 * Reduced motion: the component draws a single still frame. Off screen or in
 * a hidden tab it stops rendering. Without WebGL2 nothing is drawn and the
 * plain midnight background remains.
 */
export function HeroBackground() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 [mask-image:radial-gradient(120%_85%_at_70%_75%,black_35%,transparent_80%)]"
    >
      <GhostFibers
        glowColor="#2563eb"
        secondaryColor="#1d4ed8"
        lineColor="#38bdf8"
        gradient="depth"
        fiberStyle="lines"
        layers={3}
        threads={56}
        density={0.9}
        speed={0.22}
        flow={0.25}
        rollSpeed={0.08}
        twist={1}
        waves={1}
        spread={1.1}
        scale={1.15}
        rotation={14}
        perspective={0.6}
        depthOfField={0.7}
        particles={0}
        sparkle={0}
        glow={0.9}
        brightness={1.5}
        vignette={0.35}
        grain={0}
        mouseInteraction={false}
        pulseOnClick={false}
        dpr={1}
      />
    </div>
  );
}
