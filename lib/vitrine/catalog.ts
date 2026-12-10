import type {
  Wallpaper,
  WallpaperAsset,
  WallpaperBackground,
  WallpaperBackgroundId,
  WallpaperColor,
  WallpaperColorId,
} from "@/types";
import { backgrounds, colors, wallpapers } from "@/content/vitrine";
import { vitrineAssets } from "@/content/vitrine-assets.generated";

/** A wallpaper with its files, measurements and resolved labels. */
export interface WallpaperEntry extends Wallpaper {
  asset: WallpaperAsset;
  /** Original PNG, the downloaded file; null for paid examples. */
  full: string | null;
  /** Edição Especial: an example of a paid, made-to-order wallpaper (no download). */
  paid: boolean;
  /** WebP preview: grid image and stage texture. */
  preview: string;
  /** File name offered by the download. */
  downloadName: string;
  /** Where the H sits, in 0–1 image coordinates (y down). */
  focus: readonly [number, number];
  backgroundInfo: WallpaperBackground;
  colorInfo: WallpaperColor;
}

const backgroundById = new Map(backgrounds.map((b) => [b.id, b]));
const colorById = new Map(colors.map((c) => [c.id, c]));

export function getBackground(id: WallpaperBackgroundId): WallpaperBackground {
  const background = backgroundById.get(id);
  if (!background) throw new Error(`Vitrine: fundo desconhecido "${id}"`);
  return background;
}

export function getColor(id: WallpaperColorId): WallpaperColor {
  const color = colorById.get(id);
  if (!color) throw new Error(`Vitrine: cor desconhecida "${id}"`);
  return color;
}

/** The wordmark pushes the H to the left third; otherwise it is centered. */
const FOCUS_SIGNATURE = [0.34, 0.5] as const;
const FOCUS_CENTER = [0.5, 0.5] as const;

export const wallpaperEntries: readonly WallpaperEntry[] = wallpapers.map((wallpaper) => {
  const asset = vitrineAssets[wallpaper.id];
  if (!asset) {
    throw new Error(
      `Vitrine: "${wallpaper.id}" não tem asset. Rode \`npm run vitrine:assets\` (veja docs/vitrine-assets.md).`,
    );
  }
  const backgroundInfo = getBackground(wallpaper.background);
  const colorInfo = getColor(wallpaper.color);
  const slug = (text: string) =>
    text
      .normalize("NFD")
      .replace(/[̀-ͯ]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");

  // Paid examples have no public original (it lives in assets/vitrine/especial).
  const paid = wallpaper.collection === "especial";

  return {
    ...wallpaper,
    asset,
    paid,
    full: paid ? null : `/vitrine/full/${wallpaper.id}.png`,
    preview: `/vitrine/preview/${wallpaper.id}.webp`,
    downloadName: [
      "hyphen",
      slug(backgroundInfo.name),
      slug(colorInfo.name),
      wallpaper.edition === "assinatura" ? "assinatura" : null,
      `${asset.width}x${asset.height}`,
    ]
      .filter(Boolean)
      .join("-")
      .concat(".png"),
    focus: wallpaper.edition === "assinatura" ? FOCUS_SIGNATURE : FOCUS_CENTER,
    backgroundInfo,
    colorInfo,
  };
});

const entryById = new Map(wallpaperEntries.map((entry) => [entry.id, entry]));

export function getWallpaper(id: string | null | undefined): WallpaperEntry | undefined {
  return id ? entryById.get(id) : undefined;
}

/** "16:9", "9:16"… from the pixel size, snapped to the common ratios. */
export function aspectLabel({ width, height }: { width: number; height: number }): string {
  const ratio = width / height;
  const known = [
    [16 / 9, "16:9"],
    [9 / 16, "9:16"],
  ] as const;
  const match = known.find(([value]) => Math.abs(value - ratio) < 0.03);
  return match ? match[1] : `${width}:${height}`;
}

export function formatBytes(bytes: number): string {
  const mb = bytes / 1024 / 1024;
  return `${mb.toLocaleString("pt-BR", { maximumFractionDigits: 1, minimumFractionDigits: 1 })} MB`;
}
