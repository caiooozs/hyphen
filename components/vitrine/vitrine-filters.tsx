"use client";

import type { CSSProperties, ReactNode } from "react";
import { Radio } from "@base-ui/react/radio";
import { RadioGroup } from "@base-ui/react/radio-group";
import { XIcon } from "lucide-react";

import { cn } from "@/lib/utils";
import { vitrineContent, backgrounds, colors } from "@/content/vitrine";
import type { WallpaperBackgroundId, WallpaperColorId, WallpaperFormat } from "@/types";

export interface VitrineFilterState {
  format: WallpaperFormat | "all";
  background: WallpaperBackgroundId | "all";
  color: WallpaperColorId | "all";
}

export const NO_FILTERS: VitrineFilterState = { format: "all", background: "all", color: "all" };

const copy = vitrineContent.catalog.filters;

const CHIP =
  "inline-flex h-7 shrink-0 cursor-pointer items-center rounded-full px-2.5 text-xs font-medium whitespace-nowrap text-foreground/65 outline-none transition-colors duration-(--duration-fast) hover:not-data-checked:text-foreground focus-visible:ring-3 focus-visible:ring-ring/60 data-checked:bg-off-white data-checked:text-navy";

/** One filter: its label, then a single-choice row that scrolls sideways if it must. */
function FilterRow({
  id,
  label,
  value,
  onValueChange,
  children,
  aside,
}: {
  id: string;
  label: string;
  value: string;
  onValueChange: (value: string) => void;
  children: ReactNode;
  aside?: ReactNode;
}) {
  return (
    <div className="flex items-center gap-3 border-b border-white/[0.06] py-1.5 pr-1.5 pl-3 last:border-b-0">
      <span id={id} className="w-16 shrink-0 font-mono text-[0.625rem] tracking-[0.12em] text-foreground/45 uppercase">
        {label}
      </span>
      <RadioGroup
        aria-labelledby={id}
        value={value}
        onValueChange={(next) => onValueChange(next as string)}
        className="-my-1 flex min-w-0 items-center gap-1 overflow-x-auto py-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {children}
      </RadioGroup>
      {aside}
    </div>
  );
}

/**
 * Filters above the grid, one per row (format, background, color), each a
 * single choice. The result count and "clear" sit on the first row.
 */
export function VitrineFilters({
  value,
  count,
  onChange,
}: {
  value: VitrineFilterState;
  count: number;
  onChange: (next: VitrineFilterState) => void;
}) {
  const active = value.format !== "all" || value.background !== "all" || value.color !== "all";

  return (
    <div
      role="group"
      aria-label={copy.label}
      className="w-full rounded-2xl border border-white/10 bg-white/[0.025] shadow-[inset_0_1px_0_rgb(255_255_255/0.04)] md:w-fit md:min-w-[34rem]"
    >
      <FilterRow
        id="filtro-formato"
        label={copy.format}
        value={value.format}
        onValueChange={(format) => onChange({ ...value, format: format as VitrineFilterState["format"] })}
        aside={
          <div className="ml-auto flex shrink-0 items-center gap-1 sm:pl-3">
            <p aria-live="polite" className="font-mono text-[0.6875rem] text-foreground/50 tabular-nums max-sm:sr-only">
              {copy.count(count)}
            </p>
            <button
              type="button"
              onClick={() => onChange(NO_FILTERS)}
              aria-label={copy.clear}
              title={copy.clear}
              tabIndex={active ? 0 : -1}
              aria-hidden={!active}
              className={cn(
                "grid size-7 cursor-pointer place-items-center rounded-full text-foreground/60 outline-none transition-[opacity,color] duration-(--duration-fast) hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/60",
                !active && "pointer-events-none opacity-0",
              )}
            >
              <XIcon aria-hidden="true" className="size-3.5" />
            </button>
          </div>
        }
      >
        <Radio.Root value="all" className={CHIP}>
          {copy.all}
        </Radio.Root>
        {(["desktop", "mobile"] as const).map((format) => (
          <Radio.Root key={format} value={format} className={CHIP}>
            {copy.formats[format]}
          </Radio.Root>
        ))}
      </FilterRow>

      <FilterRow
        id="filtro-fundo"
        label={copy.background}
        value={value.background}
        onValueChange={(background) =>
          onChange({ ...value, background: background as VitrineFilterState["background"] })
        }
      >
        <Radio.Root value="all" className={CHIP}>
          {copy.all}
        </Radio.Root>
        {backgrounds.map((background) => (
          <Radio.Root key={background.id} value={background.id} className={CHIP}>
            {background.name}
          </Radio.Root>
        ))}
      </FilterRow>

      <FilterRow
        id="filtro-cor"
        label={copy.color}
        value={value.color}
        onValueChange={(color) => onChange({ ...value, color: color as VitrineFilterState["color"] })}
      >
        <Radio.Root value="all" className={CHIP}>
          {copy.all}
        </Radio.Root>
        {colors.map((color) => (
          <Radio.Root
            key={color.id}
            value={color.id}
            aria-label={color.name}
            title={color.name}
            className="group/f grid size-7 shrink-0 cursor-pointer place-items-center rounded-full outline-none focus-visible:ring-3 focus-visible:ring-ring/60"
          >
            <span
              aria-hidden="true"
              className="vitrine-orb size-4 rounded-full transition-[scale,outline-color] duration-(--duration-fast) group-hover/f:scale-110 group-data-checked/f:outline-2 group-data-checked/f:outline-offset-2 group-data-checked/f:outline-off-white"
              style={{ background: color.swatch, "--orb-glow": color.hex } as CSSProperties}
            />
          </Radio.Root>
        ))}
      </FilterRow>
    </div>
  );
}
