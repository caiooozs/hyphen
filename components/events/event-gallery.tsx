"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { Dialog } from "@base-ui/react/dialog";
import {
  ArrowRightIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  XIcon,
} from "lucide-react";

import type { EventPhoto } from "@/types";
import { cn } from "@/lib/utils";
import { Reveal } from "@/components/motion/reveal";
import { useLenis } from "@/components/providers/smooth-scroll-provider";
import { Button } from "@/components/ui/button";

/**
 * Mosaic slots, in order. From `xl` the mosaic is a collage like the
 * reference (docs/references/events-grid-reference.png): every slot is placed
 * in % of a 1390×820 canvas (the parent's aspect ratio) with an 18px gutter,
 * and tilted slightly. The intro block takes the canvas' top-left corner
 * (components/sections/events.tsx), the "Ver mais fotos" button its
 * bottom-right corner.
 *
 *   intro  | feature        | tall | top right
 *   left   |                |      | right
 *   left 2 | bottom 1 | bottom 2 | bottom 3 |
 *
 * Below `xl` the first slot spans the grid and the next six fill 2 columns
 * (3 from `md`); the last two (`xlOnly`) are shown only in the collage.
 * `sizes` follows the slot width (the container tops out at 1184px).
 */
const SLOTS = [
  {
    // Feature: the slot's ~1.3:1 fits the 4:3 photo whole.
    place: "xl:left-[25.04%] xl:top-0 xl:h-[47.8%] xl:w-[36.83%]",
    tilt: "xl:-rotate-1",
    small: "col-span-2 aspect-[4/3] md:col-span-3 md:aspect-[16/9]",
    sizes: "(min-width: 1280px) 440px, 100vw",
  },
  {
    place: "xl:left-[63.17%] xl:top-[3.66%] xl:h-[44.15%] xl:w-[16.69%]",
    tilt: "xl:rotate-1",
    small: "aspect-[3/4]",
    sizes: "(min-width: 1280px) 200px, (min-width: 768px) 33vw, 50vw",
  },
  {
    place: "xl:left-[81.15%] xl:top-0 xl:h-[40.24%] xl:w-[18.85%]",
    tilt: "xl:rotate-[1.25deg]",
    small: "aspect-[3/4]",
    sizes: "(min-width: 1280px) 230px, (min-width: 768px) 33vw, 50vw",
  },
  {
    place: "xl:left-[81.15%] xl:top-[42.44%] xl:h-[47.8%] xl:w-[18.85%]",
    tilt: "xl:-rotate-[0.75deg]",
    small: "aspect-[3/4]",
    sizes: "(min-width: 1280px) 230px, (min-width: 768px) 33vw, 50vw",
  },
  {
    place: "xl:left-[25.04%] xl:top-1/2 xl:h-1/2 xl:w-[17.41%]",
    tilt: "xl:rotate-[0.75deg]",
    small: "aspect-[3/4]",
    sizes: "(min-width: 1280px) 210px, (min-width: 768px) 33vw, 50vw",
  },
  {
    place: "xl:left-[43.74%] xl:top-1/2 xl:h-1/2 xl:w-[17.41%]",
    tilt: "xl:-rotate-[0.5deg]",
    small: "aspect-[3/4]",
    sizes: "(min-width: 1280px) 210px, (min-width: 768px) 33vw, 50vw",
  },
  {
    place: "xl:left-[62.45%] xl:top-1/2 xl:h-1/2 xl:w-[17.41%]",
    tilt: "xl:rotate-1",
    small: "aspect-[3/4]",
    sizes: "(min-width: 1280px) 210px, (min-width: 768px) 33vw, 50vw",
  },
  {
    place: "xl:left-0 xl:top-[38.78%] xl:h-[28.05%] xl:w-[23.74%]",
    tilt: "xl:rotate-[0.75deg]",
    small: "hidden xl:block",
    sizes: "290px",
  },
  {
    place: "xl:left-0 xl:top-[69.02%] xl:h-[30.98%] xl:w-[23.74%]",
    tilt: "xl:-rotate-1",
    small: "hidden xl:block",
    sizes: "290px",
  },
] as const;

/** Horizontal travel (px) that turns a touch drag into a swipe. */
const SWIPE_DISTANCE = 50;

export interface EventGalleryLabels {
  title: string;
  description: string;
  previous: string;
  next: string;
  close: string;
}

interface EventGalleryProps {
  /** Every photo, in gallery order. */
  photos: readonly EventPhoto[];
  /** Ids of the mosaic's photos, in slot order. */
  mosaic: readonly string[];
  /** "Ver mais fotos" button label. */
  more: string;
  labels: EventGalleryLabels;
}

/**
 * The "Eventos" mosaic and its gallery (lightbox). A photo opens the gallery
 * on itself, "Ver mais fotos" on the first photo; the gallery holds every
 * photo, the mosaic only the slots' picks. Arrow keys, swipe and the buttons
 * move through it, wrapping around; Esc or the close button exits.
 */
export function EventGallery({ photos, mosaic, more, labels }: EventGalleryProps) {
  const smoothScroll = useLenis();
  const [open, setOpen] = useState(false);
  const [index, setIndex] = useState(0);
  const swipe = useRef<{ x: number; y: number; id: number } | null>(null);

  const count = photos.length;
  const current = photos[index];

  const tiles = mosaic
    .map((id) => photos.findIndex((photo) => photo.id === id))
    .filter((photoIndex) => photoIndex >= 0)
    .slice(0, SLOTS.length);

  // Base UI locks native scrolling while the dialog is open; Lenis has to be
  // stopped separately (same as the navbar's mobile menu).
  useEffect(() => {
    if (!open) return;
    smoothScroll.stop();
    return () => smoothScroll.start();
  }, [open, smoothScroll]);

  const go = useCallback(
    (step: number) => setIndex((i) => (i + step + count) % count),
    [count],
  );

  function openAt(photoIndex: number) {
    setIndex(photoIndex);
    setOpen(true);
  }

  // The current photo and its neighbours stay mounted (neighbours invisible),
  // so the next photo is already loaded and changing photos crossfades.
  const mounted = new Set([(index - 1 + count) % count, index, (index + 1) % count]);

  return (
    <>
      <Reveal
        as="ul"
        stagger
        aria-label={labels.title}
        className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 xl:absolute xl:inset-0 xl:block"
      >
        {tiles.map((photoIndex, slotIndex) => {
          const photo = photos[photoIndex];
          const slot = SLOTS[slotIndex];

          return (
            <li
              key={photo.id}
              className={cn(
                "relative hover:z-10 focus-within:z-10 xl:absolute xl:aspect-auto",
                slot.small,
                slot.place,
              )}
            >
              <button
                type="button"
                aria-haspopup="dialog"
                aria-label={`${photo.event}: ${photo.alt}`}
                onClick={() => openAt(photoIndex)}
                className={cn(
                  "group/tile relative block size-full cursor-zoom-in overflow-hidden rounded-2xl border border-white/10 bg-navy shadow-[0_24px_48px_-24px_rgb(2_6_23/0.9)] outline-none",
                  "transition-[rotate,scale,box-shadow] duration-500 ease-out-quart focus-visible:ring-3 focus-visible:ring-ring/60 motion-reduce:transition-none",
                  "xl:hover:scale-[1.02] xl:hover:rotate-0 xl:hover:shadow-[0_32px_64px_-24px_rgb(2_6_23/0.95)] xl:focus-visible:rotate-0",
                  slot.tilt,
                )}
              >
                <Image
                  src={photo.src}
                  alt=""
                  fill
                  sizes={slot.sizes}
                  className="object-cover transition-transform duration-700 ease-out-quart group-hover/tile:scale-[1.04] motion-reduce:transition-none"
                  style={{ objectPosition: photo.focus }}
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-2/5 bg-linear-to-t from-midnight/70 to-transparent"
                />
                <EventChip className="absolute bottom-2.5 left-2.5 md:bottom-3 md:left-3">
                  {photo.event}
                </EventChip>
              </button>
            </li>
          );
        })}
      </Reveal>

      <div className="mt-8 flex justify-end md:mt-10 xl:absolute xl:right-0 xl:bottom-0 xl:mt-0">
        <Button variant="glass" size="lg" aria-haspopup="dialog" onClick={() => openAt(0)}>
          {more}
          <ArrowRightIcon data-icon="inline-end" aria-hidden="true" />
        </Button>
      </div>

      <Dialog.Root open={open} onOpenChange={setOpen}>
        <Dialog.Portal>
          <Dialog.Backdrop className="fixed inset-0 z-50 bg-midnight/90 backdrop-blur-md transition-opacity duration-(--duration-base) data-ending-style:opacity-0 data-starting-style:opacity-0" />
          <Dialog.Popup
            data-tone="navy"
            data-lenis-prevent
            onKeyDown={(event) => {
              if (event.key === "ArrowLeft") {
                event.preventDefault();
                go(-1);
              } else if (event.key === "ArrowRight") {
                event.preventDefault();
                go(1);
              }
            }}
            className="group/popup fixed inset-0 z-50 flex flex-col text-foreground outline-none transition-opacity duration-(--duration-base) data-ending-style:opacity-0 data-starting-style:opacity-0"
          >
            <Dialog.Title className="sr-only">{labels.title}</Dialog.Title>
            <Dialog.Description className="sr-only">{labels.description}</Dialog.Description>

            <div className="flex items-center justify-between gap-4 px-gutter pt-4 md:pt-6">
              <p aria-live="polite" className="flex min-w-0 items-center gap-3 text-sm">
                <EventChip className="text-xs">{current.event}</EventChip>
                <span className="text-muted-foreground tabular-nums">
                  {index + 1} / {count}
                </span>
              </p>
              <Dialog.Close
                aria-label={labels.close}
                render={<Button variant="glass" size="icon" />}
              >
                <XIcon aria-hidden="true" />
              </Dialog.Close>
            </div>

            <div className="relative min-h-0 flex-1 px-gutter py-4 md:px-24 md:py-6">
              <div
                className="relative size-full touch-pan-y transition-[scale] duration-(--duration-base) ease-out-quart select-none group-data-ending-style/popup:scale-[0.97] group-data-starting-style/popup:scale-[0.97] motion-reduce:transition-none"
                onPointerDown={(event) => {
                  if (event.pointerType === "mouse") return;
                  swipe.current = { x: event.clientX, y: event.clientY, id: event.pointerId };
                }}
                onPointerUp={(event) => {
                  const start = swipe.current;
                  swipe.current = null;
                  if (!start || start.id !== event.pointerId) return;
                  const dx = event.clientX - start.x;
                  const dy = event.clientY - start.y;
                  if (Math.abs(dx) > SWIPE_DISTANCE && Math.abs(dx) > Math.abs(dy)) {
                    go(dx < 0 ? 1 : -1);
                  }
                }}
                onPointerCancel={() => {
                  swipe.current = null;
                }}
              >
                {photos.map((photo, photoIndex) =>
                  mounted.has(photoIndex) ? (
                    <Image
                      key={photo.id}
                      src={photo.src}
                      alt={photoIndex === index ? photo.alt : ""}
                      aria-hidden={photoIndex === index ? undefined : true}
                      fill
                      loading="eager"
                      sizes="(min-width: 1280px) 1200px, 100vw"
                      draggable={false}
                      className={cn(
                        "object-contain transition-opacity duration-(--duration-base) motion-reduce:transition-none",
                        photoIndex === index ? "opacity-100" : "opacity-0",
                      )}
                    />
                  ) : null,
                )}
              </div>

              <Button
                variant="glass"
                size="icon-lg"
                aria-label={labels.previous}
                onClick={() => go(-1)}
                className="absolute top-1/2 left-gutter hidden -translate-y-1/2 md:inline-flex"
              >
                <ChevronLeftIcon aria-hidden="true" />
              </Button>
              <Button
                variant="glass"
                size="icon-lg"
                aria-label={labels.next}
                onClick={() => go(1)}
                className="absolute top-1/2 right-gutter hidden -translate-y-1/2 md:inline-flex"
              >
                <ChevronRightIcon aria-hidden="true" />
              </Button>
            </div>

            <div className="flex justify-center gap-3 px-gutter pb-6 md:hidden">
              <Button variant="glass" size="icon-lg" aria-label={labels.previous} onClick={() => go(-1)}>
                <ChevronLeftIcon aria-hidden="true" />
              </Button>
              <Button variant="glass" size="icon-lg" aria-label={labels.next} onClick={() => go(1)}>
                <ChevronRightIcon aria-hidden="true" />
              </Button>
            </div>
          </Dialog.Popup>
        </Dialog.Portal>
      </Dialog.Root>
    </>
  );
}

/** Glass pill with an event's name (on the photos and in the gallery). */
function EventChip({ className, children }: { className?: string; children: string }) {
  return (
    <span
      className={cn(
        "pointer-events-none inline-flex items-center rounded-full border border-white/15 bg-midnight/60 px-2.5 py-1 text-[0.6875rem] leading-none font-medium text-off-white backdrop-blur-md",
        className,
      )}
    >
      {children}
    </span>
  );
}
