"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import type { WallpaperCollection } from "@/types";
import { cn } from "@/lib/utils";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/animations/gsap";
import { mediaQueries } from "@/lib/animations/animation-config";
import { vitrineContent } from "@/content/vitrine";
import { getWallpaper, wallpaperEntries, type WallpaperEntry } from "@/lib/vitrine/catalog";
import { DETAIL_EVENT } from "@/lib/vitrine/events";
import { Heading } from "@/components/ui/typography";
import { WallpaperCard } from "./wallpaper-card";
import { EspecialCta } from "./especial-cta";
import { WallpaperDetail, type WallpaperDetailHandle } from "./wallpaper-detail";
import { NO_FILTERS, VitrineFilters, type VitrineFilterState } from "./vitrine-filters";

const copy = vitrineContent.catalog;
const PARAM = "w";


function matches(entry: WallpaperEntry, filters: VitrineFilterState) {
  return (
    (filters.format === "all" || entry.format === filters.format) &&
    (filters.background === "all" || entry.background === filters.background) &&
    (filters.color === "all" || entry.color === filters.color)
  );
}

function urlWithParam(id: string | null) {
  const url = new URL(window.location.href);
  if (id) url.searchParams.set(PARAM, id);
  else url.searchParams.delete(PARAM);
  return `${url.pathname}${url.search}${url.hash}`;
}

/**
 * The grid (filters + three collections) and the detail it opens. The open
 * wallpaper lives in `?w=<id>`: opening pushes a history entry (Back closes),
 * switching options replaces it, and a shared link opens the detail directly.
 * The URL is read in effects, so the grid itself is prerendered.
 */
export function VitrineCatalog() {
  const rootRef = useRef<HTMLDivElement>(null);
  const detailRef = useRef<WallpaperDetailHandle>(null);
  const [filters, setFilters] = useState<VitrineFilterState>(NO_FILTERS);
  const [selected, setSelected] = useState<WallpaperEntry | null>(null);
  const [open, setOpen] = useState(false);
  const pushedRef = useRef(false);
  const closingRef = useRef(false);
  const ignorePopRef = useRef(false);
  const selectedRef = useRef(selected);

  useEffect(() => {
    selectedRef.current = selected;
    window.dispatchEvent(new CustomEvent(DETAIL_EVENT, { detail: { open: Boolean(selected) } }));
  }, [selected]);

  const finishClose = useCallback(() => {
    setOpen(false);
    setSelected(null);
    closingRef.current = false;
  }, []);

  const animateClose = useCallback(async () => {
    if (closingRef.current) return false;
    closingRef.current = true;
    await detailRef.current?.animateOut();
    return true;
  }, []);

  // Deep link on load, and Back/Forward.
  useEffect(() => {
    const sync = async () => {
      if (ignorePopRef.current) {
        ignorePopRef.current = false;
        return;
      }
      const id = new URLSearchParams(window.location.search).get(PARAM);
      const target = getWallpaper(id);
      if (target) {
        setSelected(target);
        setOpen(true);
      } else if (selectedRef.current) {
        pushedRef.current = false;
        if (await animateClose()) finishClose();
      }
    };
    void sync();
    window.addEventListener("popstate", sync);
    return () => window.removeEventListener("popstate", sync);
  }, [animateClose, finishClose]);

  const openWallpaper = useCallback((wallpaper: WallpaperEntry) => {
    setSelected(wallpaper);
    setOpen(true);
    window.history.pushState(null, "", urlWithParam(wallpaper.id));
    pushedRef.current = true;
  }, []);

  const changeWallpaper = useCallback((next: WallpaperEntry) => {
    setSelected(next);
    window.history.replaceState(null, "", urlWithParam(next.id));
  }, []);

  const requestClose = useCallback(async () => {
    if (!(await animateClose())) return;
    finishClose();
    if (pushedRef.current) {
      pushedRef.current = false;
      // Drops our entry; the popstate it fires is ours, not a user's Back.
      ignorePopRef.current = true;
      window.history.back();
    } else {
      window.history.replaceState(null, "", urlWithParam(null));
    }
  }, [animateClose, finishClose]);

  const visible = useMemo(() => wallpaperEntries.filter((entry) => matches(entry, filters)), [filters]);
  const byCollection = useMemo(() => {
    const groups: Record<WallpaperCollection, WallpaperEntry[]> = { classica: [], celular: [], especial: [] };
    for (const entry of visible) groups[entry.collection].push(entry);
    return groups;
  }, [visible]);

  useCardReveal(rootRef, filters);

  return (
    // Tall enough that filtering down to a few cards never shortens the page
    // under the sticky bar (which would make the scroll position jump).
    <div ref={rootRef} className="min-h-[calc(100svh-var(--navbar-height))]">
      <VitrineFilters value={filters} count={visible.length} onChange={setFilters} />

      {visible.length === 0 && (
        <div className="flex flex-col items-start gap-4 py-24">
          <p className="text-lead text-muted-foreground">{copy.filters.empty}</p>
          <button
            type="button"
            onClick={() => setFilters(NO_FILTERS)}
            className="cursor-pointer text-sm font-medium text-highlight underline-offset-4 hover:underline"
          >
            {copy.filters.clear}
          </button>
        </div>
      )}

      {byCollection.classica.length > 0 && (
        <CollectionBlock collection="classica">
          <ul className="grid grid-cols-1 gap-x-5 gap-y-8 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {byCollection.classica.map((wallpaper, index) => (
              <WallpaperCard
                key={wallpaper.id}
                wallpaper={wallpaper}
                eager={index < 4}
                sizes="(min-width: 1280px) 290px, (min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                onOpen={openWallpaper}
              />
            ))}
          </ul>
        </CollectionBlock>
      )}

      {byCollection.celular.length > 0 && (
        <CollectionBlock collection="celular" aside>
          <ul className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3">
            {byCollection.celular.map((wallpaper) => (
              <WallpaperCard
                key={wallpaper.id}
                wallpaper={wallpaper}
                sizes="(min-width: 1024px) 250px, (min-width: 640px) 33vw, 50vw"
                onOpen={openWallpaper}
              />
            ))}
          </ul>
        </CollectionBlock>
      )}

      {byCollection.especial.length > 0 && (
        <CollectionBlock collection="especial" action={<EspecialOrder />}>
          {/* Two 16:9 and two 9:16 cards at equal height: 9:16 columns are
              (9/16)² ≈ 0.316 of a 16:9 column. */}
          <ul className="grid grid-cols-2 gap-x-4 gap-y-8 lg:grid-cols-[1fr_1fr_0.316fr_0.316fr]">
            {byCollection.especial.map((wallpaper) => (
              <WallpaperCard
                key={wallpaper.id}
                wallpaper={wallpaper}
                className={cn(wallpaper.format === "desktop" && "col-span-2 sm:col-span-1")}
                sizes={
                  wallpaper.format === "desktop"
                    ? "(min-width: 1024px) 420px, (min-width: 640px) 50vw, 100vw"
                    : "(min-width: 1024px) 140px, 50vw"
                }
                onOpen={openWallpaper}
              />
            ))}
          </ul>
        </CollectionBlock>
      )}

      <WallpaperDetail
        ref={detailRef}
        open={open}
        wallpaper={selected}
        onSelect={changeWallpaper}
        onRequestClose={requestClose}
      />
    </div>
  );
}

function CollectionBlock({
  collection,
  aside = false,
  action,
  children,
}: {
  collection: WallpaperCollection;
  /** Heading in a sticky column beside the grid (from lg). */
  aside?: boolean;
  /** Shown beside the heading (below it on small screens). */
  action?: React.ReactNode;
  children: React.ReactNode;
}) {
  const section = copy.sections[collection];
  const headingId = `colecao-${collection}`;

  return (
    <section
      aria-labelledby={headingId}
      className={cn(
        "mt-14 border-t border-white/10 pt-10 md:mt-20 md:pt-14",
        "first-of-type:mt-10 first-of-type:border-t-0 first-of-type:pt-0 md:first-of-type:mt-14",
        aside && "lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] lg:gap-12",
      )}
    >
      <div
        className={cn(
          "mb-8 md:mb-10",
          aside && "lg:sticky lg:top-[calc(var(--navbar-height)+6.5rem)] lg:mb-0 lg:self-start",
          action && "flex flex-col gap-6 md:flex-row md:items-end md:justify-between",
        )}
      >
        <div>
          <Heading as="h2" size="h3" id={headingId} className="font-semibold">
            {section.title}
          </Heading>
          <p className="mt-3 max-w-[46ch] text-muted-foreground">{section.text}</p>
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}

/**
 * Cards fade up as they scroll in, in batches (one trigger per row, not one
 * for the whole grid). Cards already on screen are left alone; with reduced
 * motion nothing is hidden. Filtering moves cards around, so it starts over
 * (reverting first, so no card stays hidden).
 */
function useCardReveal(rootRef: React.RefObject<HTMLDivElement | null>, filters: VitrineFilterState) {
  useGSAP(
    () => {
      const root = rootRef.current;
      if (!root) return;
      const mm = gsap.matchMedia();
      mm.add(mediaQueries.motion, () => {
        const cards = Array.from(root.querySelectorAll<HTMLElement>("[data-wallpaper-card]")).filter(
          (card) => card.getBoundingClientRect().top > window.innerHeight * 0.92,
        );
        if (cards.length === 0) return;
        gsap.set(cards, { opacity: 0, y: 28 });
        ScrollTrigger.batch(cards, {
          start: "top 92%",
          once: true,
          onEnter: (batch) =>
            gsap.to(batch, {
              opacity: 1,
              y: 0,
              duration: 0.8,
              ease: "expo.out",
              stagger: 0.06,
              clearProps: "opacity,transform",
            }),
        });
      });
      return () => mm.revert();
    },
    { scope: rootRef, dependencies: [filters], revertOnUpdate: true },
  );
}

/** Price and WhatsApp CTA for made-to-order wallpapers (Edição Especial). */
function EspecialOrder() {
  const offer = vitrineContent.especial;
  return (
    <div className="flex flex-wrap items-center gap-x-6 gap-y-4">
      <p>
        <span className="block text-h3 leading-none font-semibold text-off-white">{offer.price}</span>
        <span className="mt-1.5 block text-xs text-foreground/55">{offer.priceNote}</span>
      </p>
      <EspecialCta />
    </div>
  );
}
