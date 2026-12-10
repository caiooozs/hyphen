"use client";

import Image from "next/image";
import { useCallback, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { Radio } from "@base-ui/react/radio";
import { RadioGroup } from "@base-ui/react/radio-group";
import { SparkleIcon } from "lucide-react";

import { cn } from "@/lib/utils";
import { getBackground, getColor, type WallpaperEntry } from "@/lib/vitrine/catalog";
import type { PickerOption } from "@/lib/vitrine/selection";
import type { WallpaperBackgroundId, WallpaperColorId } from "@/types";

/**
 * Tracks the checked radio inside `group` and returns the style that puts an
 * indicator over it. The indicator glides between options with a CSS
 * transition (instant under reduced motion, via the duration tokens).
 */
function useIndicator(value: string) {
  const groupRef = useRef<HTMLDivElement>(null);
  const [style, setStyle] = useState<CSSProperties>({ opacity: 0 });

  const measure = useCallback(() => {
    const group = groupRef.current;
    const checked = group?.querySelector<HTMLElement>("[data-checked]");
    if (!group || !checked) {
      setStyle({ opacity: 0 });
      return;
    }
    setStyle({
      opacity: 1,
      width: checked.offsetWidth,
      height: checked.offsetHeight,
      transform: `translate(${checked.offsetLeft}px, ${checked.offsetTop}px)`,
    });
  }, []);

  useLayoutEffect(() => {
    measure();
  }, [value, measure]);

  useLayoutEffect(() => {
    const group = groupRef.current;
    if (!group) return;
    const observer = new ResizeObserver(measure);
    observer.observe(group);
    return () => observer.disconnect();
  }, [measure]);

  return { groupRef, style };
}

function PickerLabel({ id, label, value }: { id: string; label: string; value?: string }) {
  return (
    <p id={id} className="flex items-baseline gap-2 font-mono text-label text-foreground/55 uppercase">
      {label}
      {value && (
        <>
          <span aria-hidden="true">·</span>
          <span key={value} className="text-foreground normal-case animate-vitrine-swap motion-reduce:animate-none">
            {value}
          </span>
        </>
      )}
    </p>
  );
}

interface PickerProps<T extends string> {
  label: string;
  current: WallpaperEntry;
  options: PickerOption<T>[];
  onSelect: (target: WallpaperEntry) => void;
  /** An option is about to be chosen (pointer over it, or focused). */
  onPreview?: (target: WallpaperEntry) => void;
}

/** Fundo: thumbnails of what each background looks like in the current color. */
export function BackgroundPicker({ label, current, options, onSelect, onPreview }: PickerProps<WallpaperBackgroundId>) {
  const { groupRef, style } = useIndicator(current.background);
  const mobile = current.format === "mobile";

  return (
    <div className="flex flex-col gap-3">
      <PickerLabel id="picker-fundo" label={label} value={current.backgroundInfo.name} />
      <RadioGroup
        ref={groupRef}
        aria-labelledby="picker-fundo"
        value={current.background}
        onValueChange={(value) => {
          const option = options.find((o) => o.value === value);
          if (option) onSelect(option.target);
        }}
        className={cn(
          "relative grid gap-2",
          options.length >= 4 ? "grid-cols-4" : "grid-cols-3",
          mobile && "max-w-80",
        )}
      >
        <span
          aria-hidden="true"
          style={style}
          className="pointer-events-none absolute top-0 left-0 z-10 rounded-[0.6rem] ring-2 ring-(--vitrine-accent) ring-offset-2 ring-offset-midnight transition-[transform,width,height,opacity,--tw-ring-color] duration-(--duration-slow) ease-out-expo"
        />
        {options.map((option) => {
          const name = getBackground(option.value).name;
          return (
            <Radio.Root
              key={option.value}
              value={option.value}
              aria-label={option.exact ? name : `${name} (${getColor(option.target.color).name})`}
              onPointerEnter={() => onPreview?.(option.target)}
              onFocus={() => onPreview?.(option.target)}
              className="group/bg relative flex cursor-pointer flex-col gap-1.5 rounded-[0.6rem] outline-none focus-visible:ring-3 focus-visible:ring-ring/60"
            >
              <span
                className={cn(
                  "relative block overflow-hidden rounded-[0.6rem] border border-white/10 bg-navy",
                  mobile ? "aspect-[9/16]" : "aspect-video",
                )}
              >
                <Image
                  src={option.target.preview}
                  alt=""
                  fill
                  sizes={mobile ? "96px" : "120px"}
                  placeholder="blur"
                  blurDataURL={option.target.asset.blurDataURL}
                  className="object-cover opacity-70 transition-[opacity,scale] duration-(--duration-base) ease-out-quart group-hover/bg:opacity-100 group-data-checked/bg:opacity-100 group-hover/bg:scale-105"
                />
              </span>
              <span className="truncate text-center text-[0.6875rem] text-foreground/60 transition-colors group-data-checked/bg:text-foreground">
                {name}
              </span>
            </Radio.Root>
          );
        })}
      </RadioGroup>
    </div>
  );
}

const SPECIAL_COLORS = new Set<WallpaperColorId>(["lilas", "lilas-noturno"]);

/** Cor: glossy swatches; the ring glides to the chosen one. */
export function ColorPicker({ label, current, options, onSelect, onPreview }: PickerProps<WallpaperColorId>) {
  const { groupRef, style } = useIndicator(current.color);

  return (
    <div className="flex flex-col gap-3">
      <PickerLabel id="picker-cor" label={label} value={current.colorInfo.name} />
      <RadioGroup
        ref={groupRef}
        aria-labelledby="picker-cor"
        value={current.color}
        onValueChange={(value) => {
          const option = options.find((o) => o.value === value);
          if (option) onSelect(option.target);
        }}
        className="relative flex flex-wrap gap-2"
      >
        <span
          aria-hidden="true"
          style={style}
          className="pointer-events-none absolute top-0 left-0 rounded-full ring-2 ring-foreground/90 transition-[transform,opacity] duration-(--duration-slow) ease-out-expo"
        />
        {options.map((option) => {
          const color = getColor(option.value);
          return (
            <Radio.Root
              key={option.value}
              value={option.value}
              aria-label={SPECIAL_COLORS.has(option.value) ? `${color.name} (Edição Especial)` : color.name}
              title={color.name}
              onPointerEnter={() => onPreview?.(option.target)}
              onFocus={() => onPreview?.(option.target)}
              className="group/sw relative grid size-10 cursor-pointer place-items-center rounded-full outline-none focus-visible:ring-3 focus-visible:ring-ring/60"
            >
              <span
                aria-hidden="true"
                className="vitrine-orb size-7 rounded-full group-hover/sw:scale-110 group-hover/sw:shadow-[inset_0_1px_1.5px_rgb(255_255_255/0.85),inset_0_-2px_4px_rgb(0_0_0/0.45),inset_0_0_0_1px_rgb(255_255_255/0.26),0_0_20px_-2px_var(--orb-glow)] group-data-checked/sw:scale-90"
                style={{ background: color.swatch, "--orb-glow": color.hex } as CSSProperties}
              />
              {SPECIAL_COLORS.has(option.value) && (
                <SparkleIcon
                  aria-hidden="true"
                  className="absolute -top-0.5 -right-0.5 size-3 fill-off-white text-off-white"
                />
              )}
            </Radio.Root>
          );
        })}
      </RadioGroup>
    </div>
  );
}

interface SegmentedPickerProps<T extends string> {
  id: string;
  label: string;
  value: T;
  /** Every choice, in order; `target: null` means unavailable here. */
  choices: { value: T; label: string; target: WallpaperEntry | null }[];
  unavailable: string;
  onSelect: (target: WallpaperEntry) => void;
  onPreview?: (target: WallpaperEntry) => void;
}

/** Two-way pill switch (Assinatura, Formato) with a sliding thumb. */
export function SegmentedPicker<T extends string>({
  id,
  label,
  value,
  choices,
  unavailable,
  onSelect,
  onPreview,
}: SegmentedPickerProps<T>) {
  const { groupRef, style } = useIndicator(value);

  return (
    <div className="flex flex-col gap-3">
      <PickerLabel id={id} label={label} />
      <RadioGroup
        ref={groupRef}
        aria-labelledby={id}
        value={value}
        onValueChange={(next) => {
          const choice = choices.find((c) => c.value === next);
          if (choice?.target) onSelect(choice.target);
        }}
        className="relative flex w-fit rounded-full border border-white/12 bg-white/[0.04] p-1"
      >
        <span
          aria-hidden="true"
          style={style}
          className="pointer-events-none absolute top-0 left-0 rounded-full bg-off-white shadow-[inset_0_1px_0_rgb(255_255_255/0.6),0_6px_16px_-8px_var(--vitrine-accent)] transition-[transform,width,opacity] duration-(--duration-slow) ease-out-expo"
        />
        {choices.map((choice) => (
          <Radio.Root
            key={choice.value}
            value={choice.value}
            disabled={!choice.target}
            title={choice.target ? undefined : unavailable}
            onPointerEnter={() => choice.target && onPreview?.(choice.target)}
            onFocus={() => choice.target && onPreview?.(choice.target)}
            className="relative z-10 inline-flex h-9 cursor-pointer items-center rounded-full px-4 text-[0.8125rem] font-medium text-foreground/70 outline-none transition-colors duration-(--duration-base) hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/60 data-checked:text-navy data-disabled:cursor-not-allowed data-disabled:text-foreground/30"
          >
            {choice.label}
          </Radio.Root>
        ))}
      </RadioGroup>
    </div>
  );
}
