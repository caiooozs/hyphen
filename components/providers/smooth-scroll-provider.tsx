"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useRef,
  type ReactNode,
} from "react";
import Lenis from "lenis";
import { gsap, ScrollTrigger } from "@/lib/animations/gsap";
import { mediaQueries } from "@/lib/animations/animation-config";
import { scrollToSection, scrollToTop } from "@/lib/animations/scroll-to-section";

/**
 * Stable controller exposed through context. Its identity never changes, so
 * consumers do not re-render when Lenis is created or destroyed. `instance` is
 * `null` on the server, before mount, and when the user prefers reduced motion
 * (native scroll only).
 */
export interface SmoothScrollController {
  readonly instance: Lenis | null;
  /** Smooth (Lenis) or native scroll to a section id, offset for the fixed navbar. */
  scrollToSection: (target: string) => boolean;
  /** Smooth (Lenis) or native scroll to the top of the page. */
  scrollToTop: (options?: { clearHash?: boolean; focusId?: string }) => void;
  /**
   * Pause scrolling (e.g. while a modal is open). Remembered if
   * called before Lenis exists. No-op without Lenis (native scroll).
   */
  stop: () => void;
  start: () => void;
}

const SmoothScrollContext = createContext<SmoothScrollController | null>(null);

export function SmoothScrollProvider({ children }: { children: ReactNode }) {
  const lenisRef = useRef<Lenis | null>(null);
  const stoppedRef = useRef(false);

  const controller = useMemo<SmoothScrollController>(
    () => ({
      get instance() {
        return lenisRef.current;
      },
      scrollToSection: (target) => scrollToSection(lenisRef.current, target),
      scrollToTop: (options) => scrollToTop(lenisRef.current, options),
      stop: () => {
        stoppedRef.current = true;
        lenisRef.current?.stop();
      },
      start: () => {
        stoppedRef.current = false;
        lenisRef.current?.start();
      },
    }),
    [],
  );

  useEffect(() => {
    // matchMedia (not a JS hook) so reduced-motion is honored without
    // hydration mismatches, and toggling the OS setting live tears Lenis down.
    const mm = gsap.matchMedia();

    mm.add(mediaQueries.motion, () => {
      // Official GSAP + Lenis pattern: a single loop (the GSAP ticker) drives
      // Lenis, so `autoRaf` stays off.
      const lenis = new Lenis({
        autoRaf: false,
        // Wheel/touch inside `[data-lenis-prevent]` or natively scrollable
        // nested areas keep their own scrolling.
        allowNestedScroll: true,
      });
      lenisRef.current = lenis;
      // Children may have asked to stop before this ran.
      if (stoppedRef.current) lenis.stop();

      const onTick = (time: number) => lenis.raf(time * 1000);
      lenis.on("scroll", ScrollTrigger.update);
      gsap.ticker.add(onTick);
      gsap.ticker.lagSmoothing(0);

      return () => {
        gsap.ticker.remove(onTick);
        lenis.off("scroll", ScrollTrigger.update);
        lenis.destroy();
        lenisRef.current = null;
        gsap.ticker.lagSmoothing(500, 33); // restore GSAP defaults
      };
    });

    // Web fonts change layout metrics; re-measure trigger positions once ready.
    let cancelled = false;
    document.fonts.ready.then(() => {
      if (!cancelled) ScrollTrigger.refresh();
    });

    return () => {
      cancelled = true;
      mm.revert();
    };
  }, []);

  return (
    <SmoothScrollContext.Provider value={controller}>
      {children}
    </SmoothScrollContext.Provider>
  );
}

/** Access the smooth-scroll controller. Must be used under `SmoothScrollProvider`. */
export function useLenis(): SmoothScrollController {
  const context = useContext(SmoothScrollContext);
  if (!context) {
    throw new Error("useLenis must be used within <SmoothScrollProvider>");
  }
  return context;
}
