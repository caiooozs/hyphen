"use client";

import {
  useCallback,
  useEffect,
  useImperativeHandle,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type Ref,
} from "react";
import Image from "next/image";
import { Dialog } from "@base-ui/react/dialog";
import { CheckIcon, DownloadIcon, LinkIcon, XIcon } from "lucide-react";

import { cn } from "@/lib/utils";
import { gsap } from "@/lib/animations/gsap";
import { mediaQueries } from "@/lib/animations/animation-config";
import { vitrineContent } from "@/content/vitrine";
import { aspectLabel, formatBytes, type WallpaperEntry } from "@/lib/vitrine/catalog";
import {
  backgroundOptions,
  colorOptions,
  editionOptions,
  formatOptions,
  morphKind,
  neighbours,
  type MorphKind,
} from "@/lib/vitrine/selection";
import { useLenis } from "@/components/providers/smooth-scroll-provider";
import { SpecularLight } from "@/components/motion/specular-light";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { WallpaperStage } from "./wallpaper-stage";
import { poppins } from "./font";
import { EspecialCta } from "./especial-cta";
import { BackgroundPicker, ColorPicker, SegmentedPicker } from "./detail-pickers";

const copy = vitrineContent.detail;

export interface WallpaperDetailHandle {
  /** Plays the exit fade; resolves when it is done. */
  animateOut: () => Promise<void>;
}

interface WallpaperDetailProps {
  ref?: Ref<WallpaperDetailHandle>;
  open: boolean;
  wallpaper: WallpaperEntry | null;
  onSelect: (next: WallpaperEntry) => void;
  /** Esc, the close button or the backdrop. */
  onRequestClose: () => void;
}

const reduceMotion = () => window.matchMedia(mediaQueries.reduceMotion).matches;

/** Layout box of `el`, ignoring transforms (offsets are layout values). */
function restRect(el: HTMLElement): DOMRect {
  const parent = el.offsetParent as HTMLElement | null;
  const base = parent?.getBoundingClientRect() ?? { left: 0, top: 0 };
  return new DOMRect(
    base.left + el.offsetLeft - (parent?.scrollLeft ?? 0),
    base.top + el.offsetTop - (parent?.scrollTop ?? 0),
    el.offsetWidth,
    el.offsetHeight,
  );
}

/** Transform that makes `el` (at rest) cover `target`. */
function flipFrom(el: HTMLElement, target: DOMRect) {
  const rest = restRect(el);
  return {
    x: target.left - rest.left,
    y: target.top - rest.top,
    scaleX: target.width / rest.width,
    scaleY: target.height / rest.height,
  };
}

/**
 * Expanded wallpaper: the stage on the left, details and pickers on the
 * right, download at the bottom, over a blurred copy of the wallpaper itself.
 * Fades in and out (GSAP); Base UI's Dialog gives the focus trap, Esc and
 * scroll lock.
 */
export function WallpaperDetail({
  ref,
  open,
  wallpaper,
  onSelect,
  onRequestClose,
}: WallpaperDetailProps) {
  const smoothScroll = useLenis();
  const frameRef = useRef<HTMLDivElement | null>(null);
  const popupRef = useRef<HTMLDivElement | null>(null);
  const backdropRef = useRef<HTMLDivElement | null>(null);
  const introRef = useRef<gsap.core.Timeline | null>(null);
  const [previous, setPrevious] = useState(wallpaper);
  const [morph, setMorph] = useState<MorphKind>("fundo");
  const [animating, setAnimating] = useState(false);
  const [warm, setWarm] = useState<string | null>(null);
  const preview = useCallback((target: WallpaperEntry) => setWarm(target.preview), []);
  const [copied, setCopied] = useState(false);

  // Base UI locks native scroll; Lenis has to be stopped separately.
  useEffect(() => {
    if (!open) return;
    smoothScroll.stop();
    return () => smoothScroll.start();
  }, [open, smoothScroll]);

  // Pick the transition from what changed, during render, so the stage gets
  // it in the same commit as the new wallpaper.
  if (wallpaper !== previous) {
    setPrevious(wallpaper);
    if (wallpaper && previous && wallpaper.id !== previous.id) setMorph(morphKind(previous, wallpaper));
  }

  // Entrance, once the popup is in the DOM (the portal mounts it). Runs from
  // the popup's ref: React attaches a parent's ref after its children's, so
  // the stage frame is already there.
  const runIntro = useCallback(() => {
    const frame = frameRef.current;
    const popup = popupRef.current;
    if (!frame || !popup) return;
    const items = popup.querySelectorAll("[data-detail-item]");
    if (reduceMotion()) return;

    // A soft fade: the page dims, the blurred wallpaper glows in, then the
    // stage comes into focus and the panel follows. Built paused (the start
    // values apply now) and played on the next frame, so the work of mounting
    // the detail does not eat into it.
    introRef.current?.kill();
    const tl = gsap.timeline({ paused: true, defaults: { ease: "power3.out" } });
    introRef.current = tl;
    tl.fromTo(backdropRef.current, { opacity: 0 }, { opacity: 1, duration: 0.45, ease: "power1.out" }, 0);
    tl.fromTo(popup.querySelector("[data-detail-ambient]"), { opacity: 0 }, { opacity: 1, duration: 0.8 }, 0.05);
    tl.fromTo(popup.querySelector("[data-detail-chrome]"), { opacity: 0 }, { opacity: 1, duration: 0.5 }, 0.2);
    tl.fromTo(
      frame,
      { opacity: 0, scale: 0.965, y: 14, filter: "blur(10px)" },
      { opacity: 1, scale: 1, y: 0, filter: "blur(0px)", duration: 0.85, clearProps: "transform,opacity,filter" },
      0.1,
    );
    tl.fromTo(
      items,
      { opacity: 0, y: 14 },
      { opacity: 1, y: 0, duration: 0.6, stagger: 0.045, clearProps: "transform,opacity" },
      0.25,
    );
    requestAnimationFrame(() => tl.play());
  }, []);

  const setPopup = useCallback(
    (node: HTMLDivElement | null) => {
      popupRef.current = node;
      if (node) runIntro();
    },
    [runIntro],
  );

  useImperativeHandle(
    ref,
    () => ({
      animateOut: () =>
        new Promise<void>((resolve) => {
          const frame = frameRef.current;
          const popup = popupRef.current;
          if (!frame || !popup || !wallpaper || reduceMotion()) {
            resolve();
            return;
          }
          const ambient = popup.querySelector("[data-detail-ambient]");
          const chrome = popup.querySelector("[data-detail-chrome]");
          const items = popup.querySelectorAll("[data-detail-item]");
          introRef.current?.kill();
          gsap.killTweensOf([frame, backdropRef.current, ambient, chrome, ...items]);
          const tl = gsap.timeline({ defaults: { ease: "power2.in" }, onComplete: () => resolve() });
          tl.to(items, { opacity: 0, y: 8, duration: 0.22, stagger: 0.015 }, 0);
          tl.to(chrome, { opacity: 0, duration: 0.2 }, 0);
          tl.to(frame, { opacity: 0, scale: 0.975, filter: "blur(6px)", duration: 0.32 }, 0.04);
          tl.to(ambient, { opacity: 0, duration: 0.4, ease: "power1.inOut" }, 0.08);
          tl.to(backdropRef.current, { opacity: 0, duration: 0.38, ease: "power1.inOut" }, 0.14);
        }),
    }),
    [wallpaper],
  );

  // Format changes resize the frame: glide from the old box.
  const lastBox = useRef<DOMRect | null>(null);
  const lastFormat = useRef(wallpaper?.format);
  useLayoutEffect(() => {
    const frame = frameRef.current;
    if (!frame || !wallpaper) return;
    const before = lastBox.current;
    const formatChanged = lastFormat.current !== wallpaper.format;
    lastFormat.current = wallpaper.format;
    lastBox.current = restRect(frame);
    if (before && formatChanged && !reduceMotion()) {
      gsap.fromTo(
        frame,
        { ...flipFrom(frame, before), transformOrigin: "0 0" },
        { x: 0, y: 0, scaleX: 1, scaleY: 1, duration: 0.9, ease: "expo.out", clearProps: "transform" },
      );
    }
  }, [wallpaper]);

  const prefetch = useMemo(() => (wallpaper ? neighbours(wallpaper).map((w) => w.preview) : []), [wallpaper]);

  async function copyLink() {
    if (!wallpaper) return;
    const url = `${window.location.origin}/vitrine?w=${wallpaper.id}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      window.prompt(copy.copyLink, url);
    }
  }

  if (!wallpaper) return null;

  const mobile = wallpaper.format === "mobile";
  const ratio = wallpaper.asset.width / wallpaper.asset.height;
  const backgrounds = backgroundOptions(wallpaper);
  const editions = editionOptions(wallpaper);
  const formats = formatOptions(wallpaper);
  const stageLabel = `${wallpaper.backgroundInfo.name}, ${wallpaper.colorInfo.name}`;

  return (
    <Dialog.Root
      open={open}
      onOpenChange={(next) => {
        if (!next) onRequestClose();
      }}
    >
      <Dialog.Portal>
        <Dialog.Backdrop ref={backdropRef} className="fixed inset-0 z-50 bg-midnight" />
        <Dialog.Popup
          ref={setPopup}
          data-tone="navy"
          data-lenis-prevent
          className={cn(
            poppins.variable,
            "vitrine-type vitrine-detail fixed inset-0 z-50 overflow-y-auto overscroll-contain text-foreground outline-none",
          )}
          style={{ "--vitrine-accent": wallpaper.colorInfo.hex } as CSSProperties}
        >
          <BlurredWallpaper wallpaper={wallpaper} />

          <div className="relative mx-auto flex min-h-full w-full max-w-wide flex-col px-gutter pt-4 pb-8 md:pt-6">
            <div data-detail-chrome className="flex items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="on-dark" className="border-white/15 bg-white/[0.04] backdrop-blur-md">
                  {copy.collections[wallpaper.collection]}
                </Badge>
                <Badge variant="outline" className="border-white/10 text-foreground/60">
                  {copy.formats[wallpaper.format]} · {aspectLabel(wallpaper.asset)}
                </Badge>
              </div>
              <Dialog.Close aria-label={copy.close} render={<Button variant="glass" size="icon" />}>
                <XIcon aria-hidden="true" />
              </Dialog.Close>
            </div>

            <div className="grid flex-1 gap-8 py-6 lg:grid-cols-[minmax(0,1fr)_23rem] lg:items-start lg:gap-12 xl:grid-cols-[minmax(0,1fr)_25rem] xl:gap-16">
              {/* Stage: on large screens it stays in view while the panel scrolls. */}
              <div className="flex min-w-0 items-center justify-center lg:sticky lg:top-6 lg:h-[calc(100svh-8.5rem)]">
                <div
                  ref={frameRef}
                  onContextMenu={wallpaper.paid ? (e) => e.preventDefault() : undefined}
                  onDragStart={wallpaper.paid ? (e) => e.preventDefault() : undefined}
                  className={cn(
                    "relative [--stage-h:min(56svh,30rem)] lg:[--stage-h:calc(100svh-10rem)]",
                    wallpaper.paid && "select-none [-webkit-touch-callout:none]",
                  )}
                  style={{
                    width: `min(100%, calc(var(--stage-h) * ${ratio}))`,
                    aspectRatio: `${wallpaper.asset.width} / ${wallpaper.asset.height}`,
                  }}
                >
                  <WallpaperStage
                    wallpaper={wallpaper}
                    mode={morph}
                    prefetch={prefetch}
                    warm={warm}
                    sizes="(min-width: 1024px) 70vw, 100vw"
                    eager
                    label={stageLabel}
                    onAnimatingChange={setAnimating}
                    className={cn(
                      "size-full shadow-[0_40px_120px_-40px_var(--vitrine-accent),0_30px_60px_-30px_rgb(0_0_0/0.9)]",
                      mobile
                        ? "rounded-[clamp(1.25rem,3.5vw,2.5rem)] border-[clamp(4px,0.6vw,7px)] border-black ring-1 ring-white/15"
                        : "rounded-2xl ring-1 ring-white/10",
                    )}
                  />
                  {mobile && (
                    <span
                      aria-hidden="true"
                      className="absolute top-[2.2%] left-1/2 h-[2.6%] w-[28%] -translate-x-1/2 rounded-full bg-black"
                    />
                  )}
                  <StageHud wallpaper={wallpaper} animating={animating} />
                </div>
              </div>

              {/* Panel */}
              <div className="flex min-w-0 flex-col gap-6 lg:py-2">
                <div data-detail-item>
                  <Dialog.Title className="text-h2 font-semibold">
                    <span key={wallpaper.background} className="inline-block animate-vitrine-swap motion-reduce:animate-none">
                      {wallpaper.backgroundInfo.name}
                    </span>
                  </Dialog.Title>
                  <p className="mt-3 flex items-center gap-2.5 text-lead">
                    <span
                      aria-hidden="true"
                      className="vitrine-orb size-3.5 rounded-full"
                      style={{ background: wallpaper.colorInfo.swatch, "--orb-glow": wallpaper.colorInfo.hex } as CSSProperties}
                    />
                    <span key={wallpaper.color} className="animate-vitrine-swap motion-reduce:animate-none">
                      {wallpaper.colorInfo.name}
                    </span>
                    {wallpaper.edition === "assinatura" && (
                      <span className="text-foreground/50">· {copy.editions.assinatura}</span>
                    )}
                  </p>
                  <Dialog.Description className="mt-4 max-w-[44ch] text-muted-foreground">
                    {wallpaper.backgroundInfo.description}
                  </Dialog.Description>
                </div>

                {wallpaper.paid ? (
                  <EspecialOffer />
                ) : (
                  <dl data-detail-item className="grid grid-cols-3 gap-4 border-y border-white/10 py-4 font-mono">
                    <Spec label={copy.specs.resolution} value={`${wallpaper.asset.width}×${wallpaper.asset.height}`} />
                    <Spec label={copy.specs.ratio} value={aspectLabel(wallpaper.asset)} />
                    <Spec label={copy.specs.file} value={`PNG · ${formatBytes(wallpaper.asset.bytes)}`} />
                  </dl>
                )}

                {backgrounds.length > 1 && (
                  <div data-detail-item>
                    <BackgroundPicker
                      label={copy.background}
                      current={wallpaper}
                      options={backgrounds}
                      onSelect={onSelect}
                      onPreview={preview}
                    />
                  </div>
                )}
                <div data-detail-item>
                  <ColorPicker
                    label={copy.color}
                    current={wallpaper}
                    options={colorOptions(wallpaper)}
                    onSelect={onSelect}
                    onPreview={preview}
                  />
                </div>

                {(editions.length > 0 || formats.length > 0) && (
                  <div data-detail-item className="flex flex-wrap gap-x-8 gap-y-5">
                    {editions.length > 0 && (
                      <SegmentedPicker
                        id="picker-edicao"
                        label={copy.edition}
                        value={wallpaper.edition}
                        unavailable={copy.unavailable}
                        onSelect={onSelect}
                        onPreview={preview}
                        choices={(["simbolo", "assinatura"] as const).map((value) => ({
                          value,
                          label: copy.editions[value],
                          target: editions.find((o) => o.value === value)?.target ?? null,
                        }))}
                      />
                    )}
                    {formats.length > 0 && (
                      <SegmentedPicker
                        id="picker-formato"
                        label={copy.format}
                        value={wallpaper.format}
                        unavailable={copy.unavailable}
                        onSelect={onSelect}
                        onPreview={preview}
                        choices={formats.map((option) => ({
                          value: option.value,
                          label: copy.formats[option.value],
                          target: option.target,
                        }))}
                      />
                    )}
                  </div>
                )}

                {/* Floating action bar pinned to the bottom while the controls scroll.
                    Only the buttons catch pointer events so scrolling/clicks pass around them. */}
                <div
                  data-detail-item
                  className="pointer-events-none sticky bottom-4 z-10 flex gap-3 *:pointer-events-auto"
                >
                  {wallpaper.full ? (
                    <a
                      href={wallpaper.full}
                      download={wallpaper.downloadName}
                      className={cn(
                        buttonVariants({ variant: "primary", size: "lg" }),
                        "flex-1 shadow-[inset_0_1px_0_rgb(255_255_255/0.45),0_14px_32px_-10px_rgb(2_6_23/0.7)]",
                      )}
                    >
                      <DownloadIcon aria-hidden="true" />
                      {copy.download}
                      <span className="font-mono text-xs opacity-70">{formatBytes(wallpaper.asset.bytes)}</span>
                      <SpecularLight />
                    </a>
                  ) : (
                    // Paid example: no download, order it instead.
                    <EspecialCta
                      example={wallpaper}
                      className="flex-1 shadow-[inset_0_1px_0_rgb(255_255_255/0.45),0_14px_32px_-10px_rgb(2_6_23/0.7)]"
                    />
                  )}
                  <Button
                    variant="glass"
                    size="icon-lg"
                    className="bg-midnight/35 backdrop-blur-md shadow-[0_14px_32px_-10px_rgb(2_6_23/0.7)]"
                    onClick={copyLink}
                    aria-label={copied ? copy.copied : copy.copyLink}
                    title={copied ? copy.copied : copy.copyLink}
                  >
                    {copied ? <CheckIcon aria-hidden="true" /> : <LinkIcon aria-hidden="true" />}
                  </Button>
                </div>
                <p aria-live="polite" className="sr-only">
                  {copied ? copy.copied : copy.announce(wallpaper.backgroundInfo.name, wallpaper.colorInfo.name)}
                </p>
              </div>
            </div>
          </div>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

function Spec({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0">
      <dt className="text-[0.625rem] tracking-[0.14em] text-foreground/45 uppercase">{label}</dt>
      <dd className="mt-1 truncate text-[0.8125rem] text-foreground/90">{value}</dd>
    </div>
  );
}

/** Small readout on the stage: what is shown, pulsing while it transforms. */
function StageHud({ wallpaper, animating }: { wallpaper: WallpaperEntry; animating: boolean }) {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute bottom-3 left-3 flex items-center gap-2 rounded-full border border-white/15 bg-midnight/55 px-3 py-1.5 font-mono text-[0.625rem] tracking-[0.12em] text-off-white/85 uppercase backdrop-blur-md md:bottom-4 md:left-4"
    >
      <span className="relative flex size-1.5">
        <span
          className={cn(
            "absolute inset-0 rounded-full bg-(--vitrine-accent)",
            animating && "animate-ping motion-reduce:animate-none",
          )}
        />
        <span className="relative size-1.5 rounded-full bg-(--vitrine-accent)" />
      </span>
      {wallpaper.backgroundInfo.name} / {wallpaper.colorInfo.name}
    </div>
  );
}

/**
 * The wallpaper on view, blurred and dimmed, filling the screen behind the
 * detail. A new choice fades in over the previous one.
 */
function BlurredWallpaper({ wallpaper }: { wallpaper: WallpaperEntry }) {
  const [layers, setLayers] = useState([wallpaper]);
  if (layers[layers.length - 1] !== wallpaper) setLayers([...layers.slice(-1), wallpaper]);

  return (
    <div data-detail-ambient aria-hidden="true" className="pointer-events-none fixed inset-0 overflow-hidden">
      {layers.map((layer) => (
        <Image
          key={layer.id}
          src={layer.preview}
          alt=""
          fill
          unoptimized
          draggable={false}
          sizes="100vw"
          className="scale-110 object-cover opacity-100 blur-[44px] brightness-[0.8] saturate-[1.3] select-none [-webkit-user-drag:none] transition-opacity duration-700 ease-out-quart starting:opacity-0 motion-reduce:transition-none"
        />
      ))}
      {/* Keeps text legible over light wallpapers; darker under the panel. */}
      <div className="absolute inset-0 bg-midnight/35 lg:bg-linear-to-r lg:from-midnight/15 lg:via-midnight/30 lg:to-midnight/70" />
      <div className="absolute inset-0 bg-[radial-gradient(120%_90%_at_45%_45%,transparent_45%,rgb(5_13_31/0.6))]" />
    </div>
  );
}

/** Edição Especial: what it is and what it costs, in place of the file specs. */
function EspecialOffer() {
  const offer = vitrineContent.especial;
  return (
    <div data-detail-item className="border-y border-white/10 py-5">
      <div className="flex items-end justify-between gap-4">
        <p className="max-w-[18ch] text-[0.9375rem] leading-snug font-medium text-foreground/90">{offer.title}</p>
        <p className="shrink-0 text-right">
          <span className="block text-h3 leading-none font-semibold text-off-white">{offer.price}</span>
          <span className="mt-1 block text-[0.6875rem] text-foreground/50">{offer.priceNote}</span>
        </p>
      </div>
      <p className="mt-3 text-sm text-muted-foreground">{offer.text}</p>
      <p className="mt-3 text-xs text-foreground/45">{offer.note}</p>
    </div>
  );
}
