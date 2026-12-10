import type {
  WallpaperBackgroundId,
  WallpaperColorId,
  WallpaperEdition,
  WallpaperFormat,
} from "@/types";
import { wallpaperEntries, type WallpaperEntry } from "./catalog";

/**
 * Pure selection logic for the detail view. A selection is just the current
 * wallpaper; the pickers offer what exists around it and `select` resolves a
 * change to the closest real file.
 *
 *   Fundo   → backgrounds that exist in the current format
 *   Cor     → colors that exist for the current background and format
 *   Edição  → shown when the color has a signature version in this format
 *   Formato → shown when the background + color exist in PC and celular
 */

export type SelectionAxis = "format" | "background" | "color" | "edition";

export interface PickerOption<T extends string> {
  value: T;
  /** What picking it leads to. */
  target: WallpaperEntry;
  /** `false` when picking it has to change another axis too. */
  exact: boolean;
}

/** Fallback colors when the chosen background lacks the current one. */
const COLOR_FALLBACKS: Partial<Record<WallpaperColorId, readonly WallpaperColorId[]>> = {
  lilas: ["light", "azul"],
  "lilas-noturno": ["azul", "dark"],
  dark: ["azul"],
  light: ["azul"],
};

/**
 * What the pickers move within: the free wallpapers, or the paid examples of
 * the Edição Especial. A free wallpaper never leads to a paid one.
 */
function pool(current: WallpaperEntry): readonly WallpaperEntry[] {
  return wallpaperEntries.filter((entry) => entry.paid === current.paid);
}

const unique = <T,>(values: readonly T[]) => [...new Set(values)];

/**
 * Closest wallpaper to `current` that has every value in `change`. Ties go to
 * the axes in `keep`, in order, then to related colors, then catalog order.
 */
export function select(
  current: WallpaperEntry,
  change: Partial<Pick<WallpaperEntry, SelectionAxis>>,
  keep: readonly SelectionAxis[],
): WallpaperEntry {
  const candidates = pool(current).filter((entry) =>
    (Object.keys(change) as SelectionAxis[]).every((axis) => entry[axis] === change[axis]),
  );
  if (candidates.length === 0) return current;

  const fallbacks = COLOR_FALLBACKS[current.color] ?? ["azul"];
  let best = candidates[0];
  let bestScore = -1;

  for (const entry of candidates) {
    let score = 0;
    keep.forEach((axis, index) => {
      if (entry[axis] === current[axis]) score += 2 ** (keep.length - index + 2);
    });
    const related = fallbacks.indexOf(entry.color);
    if (related >= 0) score += 3 - Math.min(related, 2);
    if (score > bestScore) {
      best = entry;
      bestScore = score;
    }
  }
  return best;
}

export function backgroundOptions(current: WallpaperEntry): PickerOption<WallpaperBackgroundId>[] {
  const values = unique(
    pool(current).filter((e) => e.format === current.format).map((e) => e.background),
  );
  return values.map((value) => {
    const target =
      value === current.background
        ? current
        : select(current, { format: current.format, background: value }, ["color", "edition"]);
    return { value, target, exact: target.color === current.color && target.edition === current.edition };
  });
}

export function colorOptions(current: WallpaperEntry): PickerOption<WallpaperColorId>[] {
  const values = unique(
    pool(current)
      .filter((e) => e.format === current.format && e.background === current.background)
      .map((e) => e.color),
  );
  return values.map((value) => {
    const target =
      value === current.color
        ? current
        : select(
            current,
            { format: current.format, background: current.background, color: value },
            ["edition"],
          );
    return { value, target, exact: target.edition === current.edition };
  });
}

/** Both editions when the color has a signature version in this format, else none. */
export function editionOptions(current: WallpaperEntry): PickerOption<WallpaperEdition>[] {
  const hasSignature = pool(current).some(
    (e) => e.format === current.format && e.color === current.color && e.edition === "assinatura",
  );
  if (!hasSignature) return [];

  return (["simbolo", "assinatura"] as const).flatMap((value) => {
    if (value === current.edition) return [{ value, target: current, exact: true }];
    const target = pool(current).find(
      (e) =>
        e.format === current.format &&
        e.background === current.background &&
        e.color === current.color &&
        e.edition === value,
    );
    return target ? [{ value, target, exact: true }] : [];
  });
}

/** True when the edition exists for the current background (for disabled states). */
export function hasEdition(current: WallpaperEntry, edition: WallpaperEdition): boolean {
  return editionOptions(current).some((option) => option.value === edition);
}

/** PC and Celular when the same background + color exist in both. */
export function formatOptions(current: WallpaperEntry): PickerOption<WallpaperFormat>[] {
  const options = (["desktop", "mobile"] as const).flatMap((value) => {
    if (value === current.format) return [{ value, target: current, exact: true }];
    const match = pool(current).filter(
      (e) => e.format === value && e.background === current.background && e.color === current.color,
    );
    if (match.length === 0) return [];
    const target = match.find((e) => e.edition === current.edition) ?? match[0];
    return [{ value, target, exact: target.edition === current.edition }];
  });
  return options.length > 1 ? options : [];
}

/** Which kind of transition a change from `from` to `to` should play. */
export type MorphKind = "fundo" | "cor" | "sutil";

export function morphKind(from: WallpaperEntry, to: WallpaperEntry): MorphKind {
  if (from.background !== to.background || from.format !== to.format) return "fundo";
  if (from.color !== to.color) return "cor";
  return "sutil";
}

/** Wallpapers worth preloading around the current one (its pickers' targets). */
export function neighbours(current: WallpaperEntry): WallpaperEntry[] {
  const targets = [
    ...colorOptions(current),
    ...backgroundOptions(current),
    ...editionOptions(current),
    ...formatOptions(current),
  ].map((option) => option.target);
  return unique(targets).filter((entry) => entry.id !== current.id);
}
