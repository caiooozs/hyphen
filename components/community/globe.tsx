"use client";

import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import createGlobe, { type Arc, type COBEOptions, type Marker } from "cobe";

import { mediaQueries } from "@/lib/animations/animation-config";
import { cn } from "@/lib/utils";

/**
 * Interactive dotted globe. Adapted from Magic UI's Globe
 * (magicui.design/docs/components/globe) onto cobe v2, without `motion`:
 *
 * - cobe v2 wraps the canvas in its own <div> and never unwraps it, so the
 *   canvas is created here, inside an empty host React does not reconcile,
 *   and removed on cleanup (safe under StrictMode, HMR and unmount).
 * - cobe v2 has no loop of its own: this one runs only while the globe is
 *   on screen, and stops when nothing moves (reduced motion, idle).
 * - Each time it comes into view it faces `focus`, slightly off-center, and
 *   drifts across it. Horizontal drag spins it (vertical drags still scroll).
 * - Canvas resolution is capped (DPR <= 2 and <= 2048px a side).
 *
 * - `flights`: short pulses leave one point for the others (cobe arcs whose
 *   drawn range moves each frame), one launch at a time in a shuffled cycle,
 *   each ending in a ripple where it lands. With reduced motion the routes
 *   are drawn still instead.
 *
 * Markers with an `id` expose CSS anchors (`--cobe-{id}`): put <GlobeLabel>s
 * in `children` to pin HTML to them.
 */
type Coords = readonly [number, number];

type GlobeProps = {
  className?: string;
  /** [lat, lon] that faces the viewer when the globe comes into view. */
  focus: readonly [number, number];
  markers?: Marker[];
  /** cobe look: colors, dots, tilt (`theta`). */
  options?: Partial<COBEOptions>;
  /** Auto-rotation in radians per second (ignored with reduced motion). */
  speed?: number;
  /** Pulses from `from` to each of `to`. Keep routes under ~100 degrees:
   * cobe draws every arc at one height, so longer ones cut into the globe. */
  flights?: { from: Coords; to: readonly Coords[]; stillColor?: [number, number, number] };
  children?: ReactNode;
};

const FLIGHT = {
  /** Seconds a pulse takes to cross its route, head to landing. */
  duration: 2.4,
  /** Pulse length, as a fraction of its route. */
  tail: 0.18,
  /** Average seconds between launches (randomized +-35%). */
  interval: 0.85,
  /** Landing ripple: seconds, and peak marker size. */
  ripple: 1.2,
  rippleSize: 0.028,
} as const;

type Flight = { to: Coords; t: number; landed: number | null };

const easeInOut = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2);

function shuffled<T>(items: readonly T[]): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/** Where `focus` starts relative to the front, in radians (it drifts across). */
const START_OFFSET = -0.55;
/** Radians of spin for a drag across the globe's full width. */
const DRAG_SPIN = 1.4;
const MAX_CANVAS = 2048;

const DEFAULTS: Omit<COBEOptions, "width" | "height" | "devicePixelRatio" | "phi"> = {
  theta: 0.2,
  dark: 0,
  diffuse: 0.4,
  mapSamples: 16000,
  mapBrightness: 1.2,
  baseColor: [1, 1, 1],
  markerColor: [37 / 255, 99 / 255, 235 / 255],
  glowColor: [1, 1, 1],
};

/** cobe's phi that brings a longitude to the front (from cobe's examples). */
const phiFor = (lon: number) => Math.PI - ((lon * Math.PI) / 180 - Math.PI / 2);

export function Globe({
  className,
  focus,
  markers = [],
  options,
  speed = 0.05,
  flights,
  children,
}: GlobeProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  // Read once at mount: the globe is created imperatively, not re-rendered.
  const setup = useRef({ focus, markers, options, speed, flights });

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    const { focus, markers, options, speed, flights } = setup.current;
    const motion = window.matchMedia(mediaQueries.motion);

    const canvas = document.createElement("canvas");
    canvas.style.cssText =
      "display:block;width:100%;height:100%;opacity:0;transition:opacity 900ms ease;contain:layout paint size";
    host.append(canvas);

    let size = Math.max(1, host.clientWidth);
    const dpr = Math.min(window.devicePixelRatio || 1, 2, MAX_CANVAS / size);
    const front = phiFor(focus[1]);
    let phi = front + START_OFFSET;
    let drag = 0;
    let dragTarget = 0;
    let grab: { id: number; x: number } | null = null;
    let raf = 0;
    let last = 0;
    let visible = false;

    // Flights: active pulses, a shuffled bag of destinations, launch timer.
    const from: [number, number] = flights ? [flights.from[0], flights.from[1]] : [0, 0];
    let active: Flight[] = [];
    let bag: Coords[] = [];
    let untilLaunch = 0;
    const stillArcs = (): Arc[] =>
      flights
        ? flights.to.map((to) => ({ from, to: [to[0], to[1]], color: flights.stillColor }))
        : [];

    const launch = () => {
      if (!flights?.to.length) return;
      if (!bag.length) bag = shuffled(flights.to);
      active.push({ to: bag.pop()!, t: 0, landed: null });
    };

    /** Advances the pulses by `dt` and returns what cobe should draw. */
    const fly = (dt: number) => {
      untilLaunch -= dt;
      if (untilLaunch <= 0) {
        launch();
        untilLaunch += FLIGHT.interval * (0.65 + Math.random() * 0.7);
      }
      const arcs: Arc[] = [];
      const ripples: Marker[] = [];
      const span = 1 + FLIGHT.tail;
      active = active.filter((flight) => {
        flight.t += dt;
        // The head crosses the route, then the tail catches up with it.
        const u = easeInOut(Math.min(1, flight.t / (FLIGHT.duration * span))) * span;
        const head = Math.min(1, u);
        const start = Math.max(0, u - FLIGHT.tail);
        if (head >= 1 && flight.landed === null) flight.landed = flight.t;
        const to: [number, number] = [flight.to[0], flight.to[1]];
        if (head - start > 0.001) arcs.push({ from, to, progress: [start, head] });
        if (flight.landed === null) return true;
        const k = (flight.t - flight.landed) / FLIGHT.ripple;
        if (k < 1) ripples.push({ location: to, size: FLIGHT.rippleSize * Math.sin(Math.PI * k) ** 0.7 });
        return k < 1 || start < 1;
      });
      return { arcs, markers: ripples.length ? [...markers, ...ripples] : markers };
    };

    const globe = createGlobe(canvas, {
      ...DEFAULTS,
      ...options,
      markers,
      arcs: motion.matches ? [] : stillArcs(),
      phi,
      width: size,
      height: size,
      devicePixelRatio: dpr,
    });
    const reveal = window.setTimeout(() => (canvas.style.opacity = "1"), 120);

    const spinning = () => motion.matches && !grab;
    const flying = () => motion.matches && Boolean(flights);
    const settling = () => Math.abs(dragTarget - drag) > 0.0001;

    const frame = (now: number) => {
      raf = 0;
      if (!visible) return;
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 1 / 60;
      last = now;
      if (spinning()) phi += speed * dt;
      drag += (dragTarget - drag) * (1 - Math.exp(-dt * 7));
      globe.update({ phi: phi + drag, ...(flying() ? fly(dt) : null) });
      if (spinning() || flying() || grab || settling()) raf = requestAnimationFrame(frame);
      else last = 0;
    };
    const wake = () => {
      if (!raf && visible) raf = requestAnimationFrame(frame);
    };

    const intersection = new IntersectionObserver(([entry]) => {
      const wasVisible = visible;
      visible = entry.isIntersecting;
      if (visible && !wasVisible) {
        // Out of sight, so the jump back to the focus is never seen.
        phi = front + START_OFFSET;
        drag = dragTarget = 0;
        last = 0;
        // Fresh pulses each visit, the first one shortly after arriving.
        active = [];
        untilLaunch = 0.4;
        globe.update({ phi, ...(flying() ? { arcs: [], markers } : null) });
        wake();
      }
    });
    intersection.observe(host);

    const resize = new ResizeObserver(() => {
      const next = Math.max(1, host.clientWidth);
      if (next === size) return;
      size = next;
      globe.update({ width: size, height: size, phi: phi + drag });
    });
    resize.observe(host);

    const onPointerDown = (event: PointerEvent) => {
      if (event.button !== 0 || grab) return;
      grab = { id: event.pointerId, x: event.clientX };
      host.setPointerCapture(event.pointerId);
      host.dataset.grabbing = "";
      wake();
    };
    const onPointerMove = (event: PointerEvent) => {
      if (!grab || event.pointerId !== grab.id) return;
      dragTarget += ((event.clientX - grab.x) / size) * DRAG_SPIN;
      grab.x = event.clientX;
      wake();
    };
    const onPointerEnd = (event: PointerEvent) => {
      if (!grab || event.pointerId !== grab.id) return;
      grab = null;
      delete host.dataset.grabbing;
      wake();
    };
    const onMotionChange = () => {
      active = [];
      globe.update({ arcs: motion.matches ? [] : stillArcs(), markers });
      wake();
    };

    host.addEventListener("pointerdown", onPointerDown);
    host.addEventListener("pointermove", onPointerMove);
    host.addEventListener("pointerup", onPointerEnd);
    host.addEventListener("pointercancel", onPointerEnd);
    motion.addEventListener("change", onMotionChange);

    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(reveal);
      intersection.disconnect();
      resize.disconnect();
      host.removeEventListener("pointerdown", onPointerDown);
      host.removeEventListener("pointermove", onPointerMove);
      host.removeEventListener("pointerup", onPointerEnd);
      host.removeEventListener("pointercancel", onPointerEnd);
      motion.removeEventListener("change", onMotionChange);
      globe.destroy();
      host.replaceChildren();
      delete host.dataset.grabbing;
    };
  }, []);

  return (
    <div className={cn("relative aspect-square", className)}>
      <div
        ref={hostRef}
        aria-hidden="true"
        className="absolute inset-0 cursor-grab touch-pan-y select-none data-grabbing:cursor-grabbing"
      />
      {children}
    </div>
  );
}

/**
 * HTML pinned above a globe marker (by its `id`) with CSS anchor
 * positioning. It fades and blurs out while the marker is behind the globe,
 * and is hidden where anchor positioning is not supported (globals.css).
 */
export function GlobeLabel({
  id,
  className,
  children,
}: {
  id: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div
      aria-hidden="true"
      className={cn("globe-label", className)}
      style={
        {
          "--globe-anchor": `--cobe-${id}`,
          "--globe-visible": `var(--cobe-visible-${id}, 0)`,
        } as CSSProperties
      }
    >
      {children}
    </div>
  );
}
