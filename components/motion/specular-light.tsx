"use client";

import { useEffect, useRef } from "react";

import { mediaQueries } from "@/lib/animations/animation-config";

/**
 * The light layer of a Specular Button (React Bits,
 * reactbits.dev/components/specular-button), rendered inside every specular
 * variant of <Button> / <ButtonLink>. The rim and glow are drawn in CSS
 * (`.specular-light` in globals.css); this file only moves the light.
 *
 * Each layer registers itself from its own effect, so nothing touches a
 * button before React has hydrated it (writing styles onto server-rendered
 * buttons from an app-wide script caused a hydration mismatch). All layers
 * share one pointer listener and one animation loop that runs only while
 * some light is still moving.
 *
 * Behavior and constants follow the original: the highlight travels along
 * the rim (by perimeter, so it moves evenly on long and short edges),
 * brightens from an idle intensity as the cursor comes within `PROXIMITY`
 * px, rests on the top-left corner otherwise, and flares on press. Fine
 * pointers with motion allowed only; elsewhere the CSS rest state stays.
 */
export function SpecularLight() {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    return register(el);
  }, []);

  return <span ref={ref} aria-hidden="true" data-specular-light="" className="specular-light" />;
}

const PROXIMITY = 250;
const IDLE = 0.35;
/** Highlight radius as a fraction of the rim length (shine + fade). */
const SHINE = 0.11;

type Light = {
  spot: number;
  level: number;
  press: number;
  ready: boolean;
  radius: number;
  visible: boolean;
};

const lights = new Map<HTMLElement, Light>();
let engine: Engine | null = null;

type Engine = {
  observe: (el: HTMLElement) => void;
  unobserve: (el: HTMLElement) => void;
  wake: () => void;
  stop: () => void;
};

function register(el: HTMLElement) {
  lights.set(el, { spot: 0, level: IDLE, press: 0, ready: false, radius: 0, visible: false });
  engine ??= startEngine();
  engine.observe(el);

  return () => {
    lights.delete(el);
    engine?.unobserve(el);
    if (lights.size === 0) {
      engine?.stop();
      engine = null;
    }
  };
}

function startEngine(): Engine {
  const pointer = { x: 0, y: 0, known: false };
  const finePointer = window.matchMedia(mediaQueries.finePointer);
  const motion = window.matchMedia(mediaQueries.motion);
  let tracking = finePointer.matches && motion.matches;
  let raf = 0;
  let last = 0;

  const wake = () => {
    if (!raf) raf = requestAnimationFrame(frame);
  };

  const intersection = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      const light = lights.get(entry.target as HTMLElement);
      if (light) light.visible = entry.isIntersecting;
    }
    wake();
  });

  const resize = new ResizeObserver((entries) => {
    for (const entry of entries) {
      const light = lights.get(entry.target as HTMLElement);
      if (light) light.ready = false;
    }
    wake();
  });

  function frame(now: number) {
    raf = 0;
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 1 / 60;
    last = now;
    let moving = false;
    for (const [el, light] of lights) {
      if (light.visible && step(el, light, dt, tracking, pointer)) moving = true;
    }
    if (moving) raf = requestAnimationFrame(frame);
    else last = 0;
  }

  const onPointerMove = (event: PointerEvent) => {
    if (event.pointerType !== "mouse") return;
    pointer.x = event.clientX;
    pointer.y = event.clientY;
    pointer.known = true;
    if (tracking) wake();
  };
  const onPointerLeave = () => {
    pointer.known = false;
    wake();
  };
  const onPointerDown = (event: PointerEvent) => {
    if (!tracking || !(event.target instanceof Element)) return;
    const layer = event.target
      .closest(".specular")
      ?.querySelector<HTMLElement>(":scope > [data-specular-light]");
    const light = layer ? lights.get(layer) : undefined;
    if (!light) return;
    light.press = 1;
    wake();
  };
  const onMediaChange = () => {
    tracking = finePointer.matches && motion.matches;
    wake();
  };
  // Scrolling moves buttons under a still cursor.
  const onScroll = () => {
    if (tracking && pointer.known) wake();
  };

  window.addEventListener("pointermove", onPointerMove, { passive: true });
  window.addEventListener("pointerdown", onPointerDown, { passive: true });
  window.addEventListener("scroll", onScroll, { passive: true });
  document.documentElement.addEventListener("pointerleave", onPointerLeave);
  finePointer.addEventListener("change", onMediaChange);
  motion.addEventListener("change", onMediaChange);

  return {
    observe(el) {
      intersection.observe(el);
      resize.observe(el);
    },
    unobserve(el) {
      intersection.unobserve(el);
      resize.unobserve(el);
    },
    wake,
    stop() {
      cancelAnimationFrame(raf);
      intersection.disconnect();
      resize.disconnect();
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("scroll", onScroll);
      document.documentElement.removeEventListener("pointerleave", onPointerLeave);
      finePointer.removeEventListener("change", onMediaChange);
      motion.removeEventListener("change", onMediaChange);
    },
  };
}

/** Advances one light; returns true while it is still moving. */
function step(
  el: HTMLElement,
  light: Light,
  dt: number,
  tracking: boolean,
  pointer: { x: number; y: number; known: boolean },
) {
  const rect = el.getBoundingClientRect();
  const halfX = rect.width / 2;
  const halfY = rect.height / 2;
  if (halfX < 1 || halfY < 1) return false;
  if (!light.ready) {
    light.radius = parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0;
  }
  const r = Math.min(light.radius, halfX, halfY);
  const inset = r * (1 - Math.SQRT1_2);
  const rest = loopPosition(inset - halfX, halfY - inset, halfX, halfY, r);

  let target = rest;
  let near = 0;
  if (tracking && pointer.known) {
    const x = pointer.x - rect.left - halfX;
    const y = rect.top + halfY - pointer.y;
    const distance = Math.hypot(Math.max(Math.abs(x) - halfX, 0), Math.max(Math.abs(y) - halfY, 0));
    const t = clamp(1 - distance / PROXIMITY, 0, 1);
    near = t * t * (3 - 2 * t);
    if (near > 0) {
      const nearest = loopPosition(x, y, halfX, halfY, r);
      if (distance > 0) {
        target = nearest;
      } else {
        // Inside the button the light sways around its rest corner.
        const depth = clamp(Math.min(halfX - Math.abs(x), halfY - Math.abs(y)) / (halfY * 0.8), 0, 1);
        const sway = rest - (x / halfX) * 0.06 - (y / halfY) * 0.02;
        const offset = sway - nearest - Math.round(sway - nearest);
        target = wrap(nearest + offset * depth * depth * (3 - 2 * depth));
      }
    }
  }

  const goal = IDLE + (1 - IDLE) * near;
  let diff = 0;
  if (!light.ready) {
    light.spot = target;
    light.level = goal;
    light.ready = true;
  } else {
    diff = target - light.spot;
    diff -= Math.round(diff);
    light.spot = wrap(light.spot + diff * (1 - Math.exp(-dt * 8)));
    light.level += (goal - light.level) * (1 - Math.exp(-dt * 7));
    light.press *= Math.exp(-dt * 5);
  }

  const [rx, ry] = rimPoint(light.spot, halfX, halfY, r);
  const [bx, by] = rimPoint(light.spot + 0.5, halfX, halfY, r);
  const reach = Math.hypot(rx, ry);
  const pull = 1 - Math.min(0.35 * halfY, reach) / Math.max(reach, 0.0001);
  const perimeter = 4 * (halfX - r + halfY - r) + 2 * Math.PI * r;
  const style = el.style;
  style.setProperty("--sb-x", `${(halfX + rx).toFixed(2)}px`);
  style.setProperty("--sb-y", `${(halfY - ry).toFixed(2)}px`);
  style.setProperty("--sb-bx", `${(halfX + bx).toFixed(2)}px`);
  style.setProperty("--sb-by", `${(halfY - by).toFixed(2)}px`);
  style.setProperty("--sb-gx", `${(halfX + rx * pull).toFixed(2)}px`);
  style.setProperty("--sb-gy", `${(halfY - ry * pull).toFixed(2)}px`);
  style.setProperty("--sb-level", (light.level + light.press * 0.8).toFixed(3));
  style.setProperty("--sb-size", `${(perimeter * (SHINE + light.press * 0.06)).toFixed(1)}px`);

  return Math.abs(diff) > 0.0002 || Math.abs(goal - light.level) > 0.001 || light.press > 0.002;
}

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));
const wrap = (value: number) => value - Math.floor(value);

/** Position (0..1) along a rounded-rect rim of a point; center-based, y up. */
function loopPosition(x: number, y: number, halfX: number, halfY: number, r: number) {
  const innerX = halfX - r;
  const innerY = halfY - r;
  const arc = (Math.PI / 2) * r;
  const quarter = innerX + innerY + arc;
  const ax = Math.abs(x);
  const ay = Math.abs(y);
  const qx = ax - innerX;
  const qy = ay - innerY;
  let s: number;
  if (qx > 0 && qy > 0) s = innerY + Math.atan2(qy, qx) * r;
  else if (qx > qy) s = Math.min(ay, innerY);
  else s = innerY + arc + innerX - Math.min(ax, innerX);
  if (x < 0) s = y >= 0 ? 2 * quarter - s : 2 * quarter + s;
  else if (y < 0) s = 4 * quarter - s;
  return wrap(s / Math.max(4 * quarter, 0.0001));
}

/** Inverse of `loopPosition`: the rim point at a position; center-based, y up. */
function rimPoint(position: number, halfX: number, halfY: number, r: number): [number, number] {
  const innerX = halfX - r;
  const innerY = halfY - r;
  const arc = (Math.PI / 2) * r;
  const quarter = innerX + innerY + arc;
  let s = wrap(position) * 4 * quarter;
  let signX = 1;
  let signY = 1;
  if (s > 3 * quarter) {
    s = 4 * quarter - s;
    signY = -1;
  } else if (s > 2 * quarter) {
    s -= 2 * quarter;
    signX = -1;
    signY = -1;
  } else if (s > quarter) {
    s = 2 * quarter - s;
    signX = -1;
  }
  let x = innerX - (s - innerY - arc);
  let y = halfY;
  if (s <= innerY) {
    x = halfX;
    y = s;
  } else if (s <= innerY + arc) {
    const angle = (s - innerY) / Math.max(r, 0.0001);
    x = innerX + Math.cos(angle) * r;
    y = innerY + Math.sin(angle) * r;
  }
  return [x * signX, y * signY];
}
