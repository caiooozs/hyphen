"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";

import { cn } from "@/lib/utils";
import { mediaQueries } from "@/lib/animations/animation-config";
import type { WallpaperEntry } from "@/lib/vitrine/catalog";
import type { MorphKind } from "@/lib/vitrine/selection";
import type { MorphRenderer } from "@/lib/vitrine/morph-renderer";

interface WallpaperStageProps {
  wallpaper: WallpaperEntry;
  /** How the stage morphs into `wallpaper` when it changes. */
  mode?: MorphKind;
  /** Previews likely to be shown next (warmed in the HTTP cache). */
  prefetch?: readonly string[];
  /** A preview about to be chosen (hovered or focused): decoded ahead of time. */
  warm?: string | null;
  /** `sizes` of the still image shown before (or instead of) WebGL. */
  sizes: string;
  /** Load the still image eagerly (above the fold). */
  eager?: boolean;
  /** Accessible description of what is shown. */
  label: string;
  onAnimatingChange?: (animating: boolean) => void;
  className?: string;
}

type Engine = "pending" | "webgl" | "images";

/**
 * The wallpaper "screen". With WebGL (and motion allowed) changes play the
 * shader transitions of lib/vitrine/morph-renderer.ts; otherwise, or if the
 * context is lost, the images crossfade (instantly with reduced motion). The
 * still image underneath is also the server-rendered first paint.
 */
export function WallpaperStage({
  wallpaper,
  mode = "fundo",
  prefetch,
  warm,
  sizes,
  eager = false,
  label,
  onAnimatingChange,
  className,
}: WallpaperStageProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const rendererRef = useRef<MorphRenderer | null>(null);
  const [engine, setEngine] = useState<Engine>("pending");
  const [ready, setReady] = useState(false);
  // In WebGL mode the still layer keeps the first wallpaper (it is covered).
  const [first] = useState(wallpaper);
  const latest = useRef({ wallpaper, mode, onAnimatingChange });
  // Declared before the effects that read it, so it is fresh when they run.
  useEffect(() => {
    latest.current = { wallpaper, mode, onAnimatingChange };
  });

  // Pick the engine once mounted, and boot the renderer.
  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    const reduceMotion = window.matchMedia(mediaQueries.reduceMotion).matches;
    let cancelled = false;
    let observer: ResizeObserver | null = null;
    let canvas: HTMLCanvasElement | null = null;

    (async () => {
      const { MorphRenderer } = await import("@/lib/vitrine/morph-renderer");
      if (cancelled) return;
      if (reduceMotion || !MorphRenderer.isSupported()) {
        setEngine("images");
        return;
      }
      // A fresh canvas per renderer: a canvas whose context was released
      // cannot get a new one (matters with Strict Mode's double effects).
      canvas = document.createElement("canvas");
      canvas.setAttribute("aria-hidden", "true");
      canvas.className = "pointer-events-none absolute inset-0 size-full select-none";
      host.appendChild(canvas);

      let renderer: MorphRenderer;
      try {
        renderer = new MorphRenderer(canvas);
      } catch {
        canvas.remove();
        setEngine("images");
        return;
      }
      rendererRef.current = renderer;
      renderer.onReady = () => setReady(true);
      renderer.onStateChange = ({ animating }) => latest.current.onAnimatingChange?.(animating);
      renderer.onError = () => {
        rendererRef.current = null;
        setEngine("images");
      };

      observer = new ResizeObserver(([entry]) => {
        const box = entry.contentRect;
        renderer.resize(box.width, box.height);
      });
      observer.observe(host);
      const box = host.getBoundingClientRect();
      renderer.resize(box.width, box.height);

      setEngine("webgl");
      const current = latest.current.wallpaper;
      renderer.show(current.preview, { mode: "instant", focus: current.focus }).catch(() => {
        setEngine("images");
      });
    })();

    return () => {
      cancelled = true;
      observer?.disconnect();
      rendererRef.current?.destroy();
      rendererRef.current = null;
      canvas?.remove();
    };
  }, []);

  // Morph to each new wallpaper.
  useEffect(() => {
    const renderer = rendererRef.current;
    if (!renderer || engine !== "webgl") return;
    renderer
      .show(wallpaper.preview, { mode: latest.current.mode, focus: wallpaper.focus })
      .catch(() => setEngine("images"));
  }, [wallpaper, engine]);

  useEffect(() => {
    if (warm && engine === "webgl") rendererRef.current?.warm(warm);
  }, [warm, engine]);

  // Warm the cache for what the pickers lead to.
  useEffect(() => {
    if (!prefetch?.length || engine !== "webgl") return;
    const idle = window.requestIdleCallback ?? ((cb: () => void) => window.setTimeout(cb, 200));
    const cancel = window.cancelIdleCallback ?? window.clearTimeout;
    const handle = idle(() => rendererRef.current?.prefetch(prefetch));
    return () => cancel(handle);
  }, [prefetch, engine]);

  return (
    <div
      ref={hostRef}
      role="img"
      aria-label={label}
      onContextMenu={wallpaper.paid ? (e) => e.preventDefault() : undefined}
      onDragStart={wallpaper.paid ? (e) => e.preventDefault() : undefined}
      className={cn(
        "relative isolate overflow-hidden bg-midnight",
        wallpaper.paid && "select-none [-webkit-touch-callout:none]",
        className,
      )}
    >
      <StillLayers
        shown={engine === "webgl" ? first : wallpaper}
        hidden={engine === "webgl" && ready}
        sizes={sizes}
        eager={eager}
      />
      {wallpaper.paid && (
        <span
          aria-hidden="true"
          className="absolute inset-0 z-10 select-none [-webkit-touch-callout:none]"
        />
      )}
    </div>
  );
}

/**
 * Plain images under (or instead of) the canvas. In image mode the current
 * wallpaper fades in over the previous one; in WebGL mode the first wallpaper
 * stays until the canvas has drawn, then hides.
 */
function StillLayers({
  shown,
  hidden,
  sizes,
  eager,
}: {
  shown: WallpaperEntry;
  hidden: boolean;
  sizes: string;
  eager: boolean;
}) {
  const [layers, setLayers] = useState<WallpaperEntry[]>([shown]);

  // Keep the previous image under the new one while it fades in
  // (state derived during render, React's "previous props" pattern).
  if (layers[layers.length - 1].id !== shown.id) {
    setLayers((prev) => [...prev.filter((l) => l.id !== shown.id).slice(-1), shown]);
  }

  return (
    <div
      aria-hidden="true"
      className={cn(
        "pointer-events-none absolute inset-0 select-none transition-opacity duration-(--duration-slow)",
        hidden && "opacity-0",
      )}
    >
      {layers.map((layer) => (
        <Image
          key={layer.id}
          src={layer.preview}
          alt=""
          fill
          sizes={sizes}
          loading={eager ? "eager" : "lazy"}
          placeholder="blur"
          blurDataURL={layer.asset.blurDataURL}
          draggable={false}
          className={cn(
            "pointer-events-none object-cover select-none [-webkit-user-drag:none] transition-opacity duration-(--duration-slower) ease-out-quart",
            "starting:opacity-0",
          )}
        />
      ))}
    </div>
  );
}
