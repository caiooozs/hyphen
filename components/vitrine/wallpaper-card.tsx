"use client";

import Image from "next/image";
import type { CSSProperties } from "react";
import { ArrowUpRightIcon } from "lucide-react";

import { cn } from "@/lib/utils";
import { vitrineContent } from "@/content/vitrine";
import type { WallpaperEntry } from "@/lib/vitrine/catalog";

interface WallpaperCardProps {
  wallpaper: WallpaperEntry;
  sizes: string;
  /** Above the fold: load eagerly with high priority. */
  eager?: boolean;
  className?: string;
  onOpen: (wallpaper: WallpaperEntry) => void;
}

/**
 * A wallpaper in the grid: the image, then its background and color. Hover
 * lifts it with a glow in its own color; a click opens the detail.
 */
export function WallpaperCard({ wallpaper, sizes, eager = false, className, onOpen }: WallpaperCardProps) {
  const mobile = wallpaper.format === "mobile";
  const signature = wallpaper.edition === "assinatura";
  const badge = wallpaper.paid ? vitrineContent.especial.example : signature ? "Assinatura" : null;

  return (
    <li data-wallpaper-card={wallpaper.id} className={cn("min-w-0", className)}>
      <button
        type="button"
        aria-haspopup="dialog"
        aria-label={`${wallpaper.backgroundInfo.name}, ${wallpaper.colorInfo.name}${signature ? ", com assinatura" : ""}${wallpaper.paid ? ", exemplo da Edição Especial" : ""}`}
        onClick={() => onOpen(wallpaper)}
        onContextMenu={wallpaper.paid ? (e) => e.preventDefault() : undefined}
        onDragStart={wallpaper.paid ? (e) => e.preventDefault() : undefined}
        style={{ "--card-glow": wallpaper.colorInfo.hex } as CSSProperties}
        className={cn(
          "group/card block w-full cursor-pointer rounded-2xl text-left outline-none focus-visible:ring-3 focus-visible:ring-ring/60 focus-visible:ring-offset-4 focus-visible:ring-offset-midnight",
          wallpaper.paid && "select-none [-webkit-touch-callout:none]",
        )}
      >
        <span
          className={cn(
            "relative block overflow-hidden rounded-2xl border border-white/10 bg-navy",
            "shadow-[0_20px_40px_-28px_rgb(2_6_23/0.9)] transition-[translate,box-shadow,border-color] duration-500 ease-out-quart",
            "group-hover/card:-translate-y-1 group-hover/card:border-white/20 group-hover/card:shadow-[0_28px_60px_-26px_var(--card-glow)]",
            "motion-reduce:transition-none motion-reduce:group-hover/card:translate-y-0",
            mobile ? "aspect-[9/16]" : "aspect-video",
          )}
        >
          <Image
            src={wallpaper.preview}
            alt=""
            fill
            sizes={sizes}
            loading={eager ? "eager" : "lazy"}
            fetchPriority={eager ? "high" : undefined}
            placeholder="blur"
            blurDataURL={wallpaper.asset.blurDataURL}
            draggable={!wallpaper.paid}
            className={cn(
              "object-cover transition-transform duration-700 ease-out-quart group-hover/card:scale-[1.035] motion-reduce:transition-none",
              wallpaper.paid && "pointer-events-none select-none [-webkit-user-drag:none]",
            )}
          />
          {badge && (
            <span className="pointer-events-none absolute top-2 left-2 rounded-full border border-white/15 bg-midnight/55 px-2 py-0.5 text-[0.5625rem] font-medium tracking-[0.08em] text-off-white uppercase backdrop-blur-md">
              {badge}
            </span>
          )}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute right-2.5 bottom-2.5 grid size-8 translate-y-1 place-items-center rounded-full border border-white/15 bg-midnight/55 text-off-white opacity-0 backdrop-blur-md transition-[opacity,translate] duration-(--duration-base) ease-out-quart group-hover/card:translate-y-0 group-hover/card:opacity-100 group-focus-visible/card:translate-y-0 group-focus-visible/card:opacity-100"
          >
            <ArrowUpRightIcon className="size-4" />
          </span>
        </span>

        <span className="mt-3 flex items-center justify-between gap-3 px-0.5 text-sm">
          <span className="flex min-w-0 items-center gap-2">
            <span
              aria-hidden="true"
              className="vitrine-orb size-2.5 shrink-0 rounded-full"
              style={{ background: wallpaper.colorInfo.swatch, "--orb-glow": wallpaper.colorInfo.hex } as CSSProperties}
            />
            {/* Paid examples all share one background: the color is what tells them apart. */}
            <span className="truncate font-medium text-foreground/90">
              {wallpaper.paid ? wallpaper.colorInfo.name : wallpaper.backgroundInfo.name}
            </span>
          </span>
          {!wallpaper.paid && <span className="shrink-0 text-muted-foreground">{wallpaper.colorInfo.name}</span>}
        </span>
      </button>
    </li>
  );
}
