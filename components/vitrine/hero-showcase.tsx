"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";

import { mediaQueries } from "@/lib/animations/animation-config";
import { getWallpaper, type WallpaperEntry } from "@/lib/vitrine/catalog";
import { morphKind } from "@/lib/vitrine/selection";
import { WallpaperStage } from "./wallpaper-stage";
import { DETAIL_EVENT } from "@/lib/vitrine/events";

/**
 * Loops that alternate a color change and a background change, so the hero
 * shows both transformations. Each ends where it started.
 */
const DESKTOP_LOOP = [
  "pc-have-tech-azul",
  "pc-have-tech-roxo",
  "pc-planet-have-roxo",
  "pc-planet-have-laranja",
  "pc-vidros-ios-laranja",
  "pc-vidros-ios-rosa",
  "pc-lago-tech-rosa",
  "pc-lago-tech-verde",
  "pc-have-tech-verde",
  "pc-have-tech-agua",
];
const PHONE_LOOP = [
  "cel-vidros-ios-azul",
  "cel-cristal-azul",
  "cel-seda-azul",
  "cel-seda-light",
  "cel-cristal-light",
  "cel-vidros-ios-light",
  "cel-vidros-ios-dark",
  "cel-cristal-dark",
  "cel-seda-dark",
];

const STEP_MS = 3600;

function subscribeMotion(onChange: () => void) {
  const query = window.matchMedia(mediaQueries.motion);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}
const motionAllowed = () => window.matchMedia(mediaQueries.motion).matches;

const resolve = (ids: string[]) =>
  ids.map((id) => getWallpaper(id)).filter((entry): entry is WallpaperEntry => Boolean(entry));

/** Advances `loop` every STEP_MS while `running`. */
function useLoop(loop: WallpaperEntry[], running: boolean, offset: number) {
  const [index, setIndex] = useState(0);
  useEffect(() => {
    if (!running) return;
    let interval = 0;
    const timeout = window.setTimeout(() => {
      setIndex((i) => (i + 1) % loop.length);
      interval = window.setInterval(() => setIndex((i) => (i + 1) % loop.length), STEP_MS);
    }, STEP_MS + offset);
    return () => {
      window.clearTimeout(timeout);
      window.clearInterval(interval);
    };
  }, [running, loop.length, offset]);
  const current = loop[index];
  const previous = loop[(index - 1 + loop.length) % loop.length];
  return { current, mode: morphKind(previous, current) };
}

/**
 * Hero showcase: a desktop screen and a phone in front of it, each cycling
 * through wallpapers with the same transitions as the detail. Pauses when off
 * screen, in a background tab, behind the open detail, and never runs with
 * reduced motion.
 */
export function HeroShowcase({ label }: { label: string }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const [desktopLoop] = useState(() => resolve(DESKTOP_LOOP));
  const [phoneLoop] = useState(() => resolve(PHONE_LOOP));
  const [inView, setInView] = useState(false);
  const [pageVisible, setPageVisible] = useState(true);
  const [detailOpen, setDetailOpen] = useState(false);
  // Server render and reduced motion: no loop.
  const motionOk = useSyncExternalStore(subscribeMotion, motionAllowed, () => false);

  useEffect(() => {
    const root = rootRef.current;
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), {
      threshold: 0.2,
    });
    if (root) observer.observe(root);

    const onVisibility = () => setPageVisible(document.visibilityState === "visible");
    document.addEventListener("visibilitychange", onVisibility);
    const onDetail = (event: Event) =>
      setDetailOpen(Boolean((event as CustomEvent<{ open: boolean }>).detail?.open));
    window.addEventListener(DETAIL_EVENT, onDetail);

    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener(DETAIL_EVENT, onDetail);
    };
  }, []);

  const running = motionOk && inView && pageVisible && !detailOpen;
  const desktop = useLoop(desktopLoop, running, 0);
  const phone = useLoop(phoneLoop, running, STEP_MS / 2);

  return (
    <div ref={rootRef} className="relative pr-[12%] pb-[10%] sm:pr-[14%]">
      {/* Desktop screen */}
      <div className="relative rounded-2xl border border-white/10 bg-white/[0.03] p-1.5 shadow-[0_50px_120px_-50px_rgb(37_99_235/0.55),0_30px_60px_-30px_rgb(2_6_23/0.9)] backdrop-blur-sm sm:p-2">
        <div className="mb-1.5 flex items-center gap-1.5 px-1.5 sm:mb-2" aria-hidden="true">
          <span className="size-2 rounded-full bg-white/15" />
          <span className="size-2 rounded-full bg-white/15" />
          <span className="size-2 rounded-full bg-white/15" />
          <span className="ml-auto font-mono text-[0.5625rem] tracking-[0.14em] text-white/35 uppercase">
            {desktop.current.backgroundInfo.name} / {desktop.current.colorInfo.name}
          </span>
        </div>
        <WallpaperStage
          wallpaper={desktop.current}
          mode={desktop.mode}
          sizes="(min-width: 1024px) 560px, 90vw"
          eager
          label={label}
          className="aspect-video rounded-[0.6rem]"
        />
      </div>

      {/* Phone */}
      <div className="absolute right-0 bottom-0 w-[27%] rounded-[clamp(0.9rem,2.4vw,1.6rem)] border-[clamp(3px,0.45vw,5px)] border-black bg-black shadow-[0_30px_60px_-20px_rgb(2_6_23/0.95)] ring-1 ring-white/15">
        <WallpaperStage
          wallpaper={phone.current}
          mode={phone.mode}
          sizes="(min-width: 1024px) 160px, 27vw"
          label={label}
          className="aspect-[9/16] rounded-[clamp(0.65rem,2vw,1.3rem)]"
        />
        <span
          aria-hidden="true"
          className="absolute top-[3%] left-1/2 h-[3.2%] w-[30%] -translate-x-1/2 rounded-full bg-black"
        />
      </div>
    </div>
  );
}
