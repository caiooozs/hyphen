"use client";

/**
 * Profile Card, from React Bits (reactbits.dev/components/profile-card,
 * registry `@react-bits/ProfileCard-TS-TW`). Adapted for Hyphen:
 *
 * - Navy glass frame and a foil retuned to the brand blues (the original
 *   foil is a full rainbow).
 * - Photos go through next/image with a per-photo focal point and zoom,
 *   since member photos are framed very differently. The original expects
 *   cut-out portraits with the foil showing around them; with full-bleed
 *   photos the foil sits on top instead, and only while the card is lit.
 * - The settle-in "intro" plays when the card first scrolls into view
 *   (with an optional delay, to stagger a row), not at page load.
 * - No icon dependency; the footer (handle, status, link) only renders when
 *   there is data, and its link is a site Specular button.
 * - Touch keeps both pan directions (cards sit in a horizontal carousel on
 *   small screens); the original's device-orientation tilt is dropped.
 * - Settings are synced in an effect instead of during render (lint).
 */
import { memo, useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import Image from "next/image";
import { ArrowUpRightIcon } from "lucide-react";

import { ButtonLink } from "@/components/ui/button-link";
import { cn } from "@/lib/utils";

export type ProfilePhoto = {
  src: string;
  /** Focal point, as a CSS position ("52% 40%"): stays in place when zoomed. */
  focus?: string;
  /** Zoom around the focal point, for loosely framed photos. */
  zoom?: number;
};

type ProfileCardProps = {
  photo?: ProfilePhoto | null;
  /** Shown in the tile when there is no photo yet. */
  placeholder?: ReactNode;
  name?: string;
  title?: string;
  handle?: string;
  status?: string;
  /** Footer link (e.g. LinkedIn). Alone, it fills the footer as a button. */
  link?: { href: string; label: string; icon?: ReactNode; ariaLabel?: string };
  radius?: number;
  holo?: number;
  glare?: number;
  enableTilt?: boolean;
  tiltStrength?: number;
  parallax?: number;
  intro?: boolean;
  /** Seconds to wait, once in view, before the intro plays. */
  introDelay?: number;
  /** next/image `sizes` for the photo. */
  sizes?: string;
  className?: string;
};

type Engine = {
  aim: (nx: number, ny: number, on?: boolean) => void;
  release: () => void;
  write: () => void;
};

const THEME: Record<string, string> = {
  "--pc-frame": "rgb(11 27 58 / 0.55)",
  "--pc-frame-edge": "rgb(248 250 252 / 0.09)",
  "--pc-frame-highlight": "rgb(248 250 252 / 0.08)",
  "--pc-frame-shadow": "0 24px 48px -22px rgb(2 6 23 / 0.85), 0 6px 16px -8px rgb(2 6 23 / 0.5)",
  "--pc-tile": "linear-gradient(180deg, #13284f 0%, #0b1b3a 100%)",
  "--pc-tile-edge": "rgb(248 250 252 / 0.08)",
  "--pc-tile-highlight": "rgb(248 250 252 / 0.12)",
  "--pc-tile-shadow": "0 4px 10px -4px rgb(2 6 23 / 0.7)",
  "--pc-ink": "#f8fafc",
  "--pc-muted": "rgb(248 250 252 / 0.62)",
  "--pc-shade": "rgb(2 6 23 / 0.45)",
  "--pc-blend": "color-dodge",
  "--pc-holo-filter": "hue-rotate(0deg)",
  "--pc-sheen": "rgb(255 255 255 / 0.16)",
};

const GRAIN = `url("data:image/svg+xml,${encodeURIComponent(
  "<svg xmlns='http://www.w3.org/2000/svg' width='500' height='500'><filter id='g' x='0' y='0' width='100%' height='100%' color-interpolation-filters='sRGB'><feTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0.55 0 0 0 -0.24 0.55 0 0 0 -0.24 0.55 0 0 0 -0.24 0 0 0 0 1'/></filter><rect width='100%' height='100%' filter='url(#g)'/></svg>",
)}")`;

/** Foil bands in the brand blues: sky, ice, electric, a deeper blue. */
const SPECTRUM =
  "repeating-linear-gradient(0deg, hsl(199, 92%, 66%) 5%, hsl(214, 95%, 88%) 10%, hsl(221, 83%, 62%) 15%, hsl(190, 90%, 70%) 20%, hsl(226, 80%, 70%) 25%, hsl(205, 95%, 80%) 30%, hsl(199, 92%, 66%) 35%)";
const BARS =
  "repeating-linear-gradient(-45deg, #0e152e 0%, hsl(205, 20%, 60%) 3.8%, hsl(205, 35%, 68%) 4.5%, hsl(205, 20%, 60%) 5.2%, #0e152e 10%, #0e152e 12%)";
const FALLOFF =
  "radial-gradient(farthest-corner circle at var(--pc-pointer-x) var(--pc-pointer-y), hsla(0, 0%, 0%, 0.1) 12%, hsla(0, 0%, 0%, 0.15) 20%, hsla(0, 0%, 0%, 0.25) 120%)";

const ROOT_VARS = {
  "--pc-light-x": "50%",
  "--pc-light-y": "50%",
  "--pc-pointer-x": "50%",
  "--pc-pointer-y": "50%",
  "--pc-band-x": "50%",
  "--pc-band-y": "50%",
  "--pc-reach": 0,
  "--pc-rotate-x": "0deg",
  "--pc-rotate-y": "0deg",
  "--pc-shift-x": "0px",
  "--pc-shift-y": "0px",
  "--pc-tilt": 0,
  "--pc-active": 0,
};

const SHEEN_STYLE: CSSProperties = {
  background:
    "radial-gradient(farthest-corner circle at calc(var(--pc-light-x) - 10px) calc(var(--pc-light-y) - 10px), var(--pc-sheen) 0%, transparent 55%)",
  opacity: "calc(var(--pc-holo) * var(--pc-active))",
};

const HOLO_STYLE: CSSProperties = {
  backgroundImage: `${SPECTRUM}, ${BARS}, ${FALLOFF}`,
  backgroundPosition: "0 var(--pc-band-y), var(--pc-band-x) var(--pc-band-y), center",
  backgroundSize: "500% 500%, 300% 300%, 200% 200%",
  backgroundBlendMode: "color, hard-light",
  filter:
    "brightness(calc(0.66 + 0.19 * var(--pc-active))) contrast(calc(1.33 + 0.17 * var(--pc-active))) saturate(calc(0.33 + 0.17 * var(--pc-active))) var(--pc-holo-filter)",
  // --pc-holo-rest: how much foil shows at rest (none over a photo).
  opacity:
    "calc(var(--pc-holo) * var(--pc-holo-gain) * (var(--pc-holo-rest) + (1 - var(--pc-holo-rest)) * var(--pc-active)))",
};

const GLOW_STYLE: CSSProperties = {
  backgroundImage:
    "linear-gradient(45deg, hsl(190, 90%, 72%), hsl(221, 83%, 66%), hsl(214, 95%, 88%), hsl(199, 92%, 66%), hsl(226, 80%, 72%)), radial-gradient(circle at var(--pc-pointer-x) var(--pc-pointer-y), hsl(0, 0%, 70%) 0%, hsla(0, 0%, 30%, 0.2) 90%), var(--pc-grain)",
  backgroundSize: "250% 250%, 100% 100%, 220px 220px",
  backgroundPosition: "var(--pc-pointer-x) var(--pc-pointer-y), center, 0 0",
  backgroundBlendMode: "color-dodge",
  filter:
    "brightness(calc(2 - var(--pc-reach))) contrast(calc(var(--pc-reach) + 2)) saturate(calc(0.5 + var(--pc-reach)))",
  mixBlendMode: "luminosity",
  opacity: "calc(var(--pc-active) * 0.35)",
};

/** Photos are graded slightly at rest (they come from very different light)
 *  and get their full color back as the card lights up. */
const PHOTO_STYLE: CSSProperties = {
  inset: "calc(var(--pc-parallax) * -1)",
  width: "calc(100% + var(--pc-parallax) * 2)",
  height: "calc(100% + var(--pc-parallax) * 2)",
  transform: "translate3d(var(--pc-shift-x), var(--pc-shift-y), 0)",
  filter: "saturate(calc(0.72 + 0.28 * var(--pc-active))) contrast(1.04)",
};

const SCRIM_STYLE: CSSProperties = {
  background:
    "linear-gradient(to top, rgb(5 12 28 / 0.82) 0%, rgb(5 12 28 / 0.7) 10%, rgb(5 12 28 / 0.45) 22%, rgb(5 12 28 / 0.18) 34%, rgb(5 12 28 / 0) 48%)",
};

const GLARE_STYLE: CSSProperties = {
  background:
    "radial-gradient(farthest-corner circle at var(--pc-light-x) var(--pc-light-y), rgba(255, 255, 255, 0.8) 0%, rgba(255, 255, 255, 0.36) 20%, rgba(255, 255, 255, 0) 60%)",
  opacity: "calc(var(--pc-glare) * var(--pc-active))",
};

const SHADE_STYLE: CSSProperties = {
  background:
    "radial-gradient(farthest-corner circle at var(--pc-light-x) var(--pc-light-y), transparent 30%, var(--pc-shade) 100%)",
  opacity: "calc(var(--pc-glare) * var(--pc-tilt))",
};

const ROOT = "relative w-full touch-manipulation [perspective:1000px] [-webkit-tap-highlight-color:transparent]";
const BODY =
  "relative flex flex-col gap-2.5 rounded-[calc(var(--pc-radius)+10px)] p-2.5 backdrop-blur-[20px] backdrop-saturate-[1.6] will-change-transform [background:var(--pc-frame)] [box-shadow:var(--pc-frame-shadow)] [transform:rotateX(var(--pc-rotate-x))_rotateY(var(--pc-rotate-y))]";
const TILE =
  "relative isolate aspect-[4/5] overflow-hidden rounded-[var(--pc-radius)] [background:var(--pc-tile)] [box-shadow:var(--pc-tile-shadow)]";
const LAYER = "pointer-events-none absolute inset-0 rounded-[inherit]";
const HOLO = `${LAYER} [mix-blend-mode:var(--pc-blend)]`;
const HOLO_LAYER = "absolute inset-0";
const PHOTO = "pointer-events-none absolute select-none";
/** Rounds the photo. The tile's own overflow clip is not enough: the photo is a
 *  composited layer (parallax transform) inside the 3D-tilted card, and Chrome
 *  then drops the rounded corners. clip-path always applies. */
const PHOTO_CLIP = `${LAYER} overflow-hidden [clip-path:inset(0_round_var(--pc-radius))]`;
const INFO = "absolute right-4 bottom-4 left-4 text-off-white";
const NAME = "text-lg leading-tight font-semibold tracking-[-0.01em]";
const TITLE = "mt-1 text-[0.8125rem] leading-snug text-off-white/75";
const TILE_RIM = `${LAYER} [box-shadow:inset_0_0_0_1px_var(--pc-tile-edge),inset_0_1px_0_var(--pc-tile-highlight)]`;
const FOOTER = "flex min-w-0 items-center gap-3";
const META = "flex min-w-0 flex-1 flex-col gap-[3px]";
const HANDLE = "truncate text-sm leading-tight font-semibold text-[var(--pc-ink)]";
const STATUS =
  "flex items-center gap-1.5 text-xs leading-tight whitespace-nowrap text-[var(--pc-muted)] before:size-1.5 before:flex-none before:rounded-full before:bg-sky before:content-['']";
const GLARE = `${LAYER} mix-blend-overlay`;
const RIM = `${LAYER} [box-shadow:inset_0_0_0_1px_var(--pc-frame-edge),inset_0_1px_0_var(--pc-frame-highlight)]`;

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

/** The holographic foil. Its grainy glow is left out over photos (it reads
 *  as noise on faces); the light bands stay. */
function Foil({ grain = true }: { grain?: boolean }) {
  return (
    <span className={HOLO} style={HOLO_STYLE}>
      {grain && <span className={HOLO_LAYER} style={GLOW_STYLE} />}
    </span>
  );
}

function ProfileCard({
  photo,
  placeholder,
  name,
  title,
  handle,
  status,
  link,
  radius = 16,
  holo = 0.6,
  glare = 0.4,
  enableTilt = true,
  tiltStrength = 10,
  parallax = 8,
  intro = true,
  introDelay = 0,
  sizes = "(min-width: 1024px) 18vw, 75vw",
  className,
}: ProfileCardProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const engineRef = useRef<Engine | null>(null);
  const settingsRef = useRef({ enableTilt, tiltStrength, parallax, intro, introDelay });

  useEffect(() => {
    settingsRef.current = { enableTilt, tiltStrength, parallax, intro, introDelay };
    engineRef.current?.write();
  });

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const size = { width: root.offsetWidth, height: root.offsetHeight };
    const x = { p: 0, v: 0, target: 0 };
    const y = { p: 0, v: 0, target: 0 };
    const light = { p: 0, target: 0 };
    let raf = 0;
    let last = 0;
    let slowUntil = 0;
    let touchId: number | null = null;
    let introTimer = 0;

    const write = () => {
      const { enableTilt: tiltOn, tiltStrength: strength, parallax: depth } = settingsRef.current;
      const angle = tiltOn && !reduced ? strength : 0;
      const tilt = Math.min(1, Math.hypot(x.p, y.p));
      const style = root.style;
      style.setProperty("--pc-light-x", `${((x.p + 1) * 0.5 * size.width).toFixed(1)}px`);
      style.setProperty("--pc-light-y", `${((y.p + 1) * 0.5 * size.height).toFixed(1)}px`);
      style.setProperty("--pc-pointer-x", `${((x.p + 1) * 50).toFixed(2)}%`);
      style.setProperty("--pc-pointer-y", `${((y.p + 1) * 50).toFixed(2)}%`);
      style.setProperty("--pc-band-x", `${(50 + x.p * 15).toFixed(2)}%`);
      style.setProperty("--pc-band-y", `${(50 + y.p * 15).toFixed(2)}%`);
      style.setProperty("--pc-rotate-x", `${(y.p * angle).toFixed(3)}deg`);
      style.setProperty("--pc-rotate-y", `${(-x.p * angle).toFixed(3)}deg`);
      style.setProperty("--pc-shift-x", `${(x.p * (reduced ? 0 : depth)).toFixed(2)}px`);
      style.setProperty("--pc-shift-y", `${(y.p * (reduced ? 0 : depth)).toFixed(2)}px`);
      style.setProperty("--pc-reach", tilt.toFixed(4));
      style.setProperty("--pc-tilt", (tilt * light.p).toFixed(4));
      style.setProperty("--pc-active", light.p.toFixed(4));
    };

    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000 || 0);
      last = now;
      const slow = now < slowUntil;
      const stiffness = slow ? 24 : 120;
      const damping = slow ? 9 : 16;
      const steps = Math.max(1, Math.ceil(dt / (1 / 120)));
      const h = dt / steps;
      for (let i = 0; i < steps; i++) {
        for (const axis of [x, y]) {
          axis.v += (stiffness * (axis.target - axis.p) - damping * axis.v) * h;
          axis.p += axis.v * h;
        }
      }
      const tau = light.target > light.p ? 0.18 : slow ? 0.9 : 0.45;
      light.p += (light.target - light.p) * (1 - Math.exp(-dt / tau));
      write();
      const moving =
        Math.abs(x.target - x.p) > 0.0005 ||
        Math.abs(y.target - y.p) > 0.0005 ||
        Math.abs(x.v) > 0.0005 ||
        Math.abs(y.v) > 0.0005 ||
        Math.abs(light.target - light.p) > 0.002;
      if (moving) {
        raf = requestAnimationFrame(frame);
      } else {
        x.p = x.target;
        y.p = y.target;
        light.p = light.target;
        write();
        raf = 0;
      }
    };

    const wake = () => {
      if (raf) return;
      last = performance.now();
      raf = requestAnimationFrame(frame);
    };

    const aim = (nx: number, ny: number, on = true) => {
      x.target = clamp(nx, -1, 1);
      y.target = clamp(ny, -1, 1);
      light.target = on ? 1 : 0;
      slowUntil = 0;
      wake();
    };

    const aimAt = (event: PointerEvent) => {
      const rect = root.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      aim(((event.clientX - rect.left) / rect.width) * 2 - 1, ((event.clientY - rect.top) / rect.height) * 2 - 1);
    };

    const release = () => aim(0, 0, false);

    const onEnter = (event: PointerEvent) => {
      if (event.pointerType === "mouse") aimAt(event);
    };
    const onMove = (event: PointerEvent) => {
      if (event.pointerType === "mouse" || event.pointerId === touchId) aimAt(event);
    };
    const onLeave = (event: PointerEvent) => {
      if (event.pointerType === "mouse") release();
    };
    const onDown = (event: PointerEvent) => {
      if (event.pointerType === "mouse") return;
      touchId = event.pointerId;
      aimAt(event);
    };
    const onUp = (event: PointerEvent) => {
      if (event.pointerId !== touchId) return;
      touchId = null;
      release();
    };

    root.addEventListener("pointerenter", onEnter);
    root.addEventListener("pointermove", onMove);
    root.addEventListener("pointerleave", onLeave);
    root.addEventListener("pointerdown", onDown);
    root.addEventListener("pointerup", onUp);
    root.addEventListener("pointercancel", onUp);

    const resize = new ResizeObserver(() => {
      size.width = root.offsetWidth;
      size.height = root.offsetHeight;
      write();
    });
    resize.observe(root);

    engineRef.current = { aim, release, write };
    write();

    // The intro (tilted, then settling slowly) plays once, on first view.
    const playIntro = () => {
      if (light.target > 0) return; // already being hovered
      x.p = 0.62;
      y.p = -0.55;
      light.p = 1;
      slowUntil = performance.now() + 1400;
      write();
      wake();
    };
    const view = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        view.disconnect();
        introTimer = window.setTimeout(playIntro, settingsRef.current.introDelay * 1000);
      },
      { threshold: 0.4 },
    );
    if (settingsRef.current.intro && !reduced) view.observe(root);

    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(introTimer);
      view.disconnect();
      resize.disconnect();
      root.removeEventListener("pointerenter", onEnter);
      root.removeEventListener("pointermove", onMove);
      root.removeEventListener("pointerleave", onLeave);
      root.removeEventListener("pointerdown", onDown);
      root.removeEventListener("pointerup", onUp);
      root.removeEventListener("pointercancel", onUp);
      engineRef.current = null;
    };
  }, []);

  const showMeta = Boolean(handle || status);
  const showFooter = showMeta || Boolean(link);

  return (
    <div
      ref={rootRef}
      className={cn(ROOT, className)}
      style={
        {
          ...ROOT_VARS,
          ...THEME,
          "--pc-radius": `${Math.max(0, radius)}px`,
          "--pc-holo": clamp(holo, 0, 1),
          "--pc-glare": clamp(glare, 0, 1),
          "--pc-parallax": `${Math.max(0, parallax)}px`,
          "--pc-grain": GRAIN,
          "--pc-holo-rest": photo ? 0 : 0.5,
          "--pc-holo-gain": photo ? 0.45 : 0.75,
        } as CSSProperties
      }
    >
      <div className={BODY}>
        <div className={TILE}>
          <span className={LAYER} style={SHEEN_STYLE} />
          {!photo && <Foil />}
          {photo ? (
            <span className={PHOTO_CLIP}>
              <span className={PHOTO} style={PHOTO_STYLE}>
                <Image
                  src={photo.src}
                  alt={name ? `Foto de ${name}` : ""}
                  fill
                  sizes={sizes}
                  draggable={false}
                  className="object-cover"
                  style={{
                    objectPosition: photo.focus ?? "50% 50%",
                    transformOrigin: photo.focus ?? "50% 50%",
                    scale: photo.zoom ?? 1,
                  }}
                />
              </span>
            </span>
          ) : (
            placeholder
          )}
          {photo && <Foil grain={false} />}
          {(name || title) && (
            <>
              <span className={LAYER} style={SCRIM_STYLE} />
              <div className={INFO}>
                {name && <h3 className={NAME}>{name}</h3>}
                {title && <p className={TITLE}>{title}</p>}
              </div>
            </>
          )}
          <span className={TILE_RIM} />
        </div>

        {showFooter && (
          <div className={cn(FOOTER, showMeta && "px-3 pt-1 pb-1.5")}>
            {showMeta && (
              <div className={META}>
                {handle && <span className={HANDLE}>@{handle}</span>}
                {status && <span className={STATUS}>{status}</span>}
              </div>
            )}
            {link && (
              <ButtonLink
                href={link.href}
                variant="glass"
                size="sm"
                aria-label={link.ariaLabel}
                className={cn("relative z-10", !showMeta && "w-full")}
              >
                {link.icon}
                {link.label}
                <ArrowUpRightIcon aria-hidden="true" className="ml-auto" />
              </ButtonLink>
            )}
          </div>
        )}

        <span className={GLARE} style={GLARE_STYLE} />
        <span className={LAYER} style={SHADE_STYLE} />
        <span className={RIM} />
      </div>
    </div>
  );
}

export default memo(ProfileCard);
