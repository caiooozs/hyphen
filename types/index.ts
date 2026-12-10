export interface NavItem {
  label: string;
  /** Homepage anchor (`#sobre`) or a route of its own (`/vitrine`). */
  href: `#${string}` | `/${string}`;
  /** Featured link: drawn as a glowing pill in the navbar. */
  highlight?: boolean;
}

/* ------------------------------------------------------------------ */
/* Vitrine (wallpapers)                                                */
/* ------------------------------------------------------------------ */

export type WallpaperFormat = "desktop" | "mobile";
/** `simbolo`: only the H. `assinatura`: H + "HYPHEN COMMUNITY" wordmark. */
export type WallpaperEdition = "simbolo" | "assinatura";
export type WallpaperCollection = "classica" | "celular" | "especial";

export type WallpaperBackgroundId =
  | "have-tech"
  | "lago-tech"
  | "planet-have"
  | "vidros-ios"
  | "cristal"
  | "seda";

export type WallpaperColorId =
  | "azul"
  | "dark"
  | "light"
  | "roxo"
  | "rosa"
  | "vermelho"
  | "laranja"
  | "amarelo"
  | "verde"
  | "agua"
  | "lilas"
  | "lilas-noturno";

export interface WallpaperBackground {
  id: WallpaperBackgroundId;
  name: string;
  description: string;
}

export interface WallpaperColor {
  id: WallpaperColorId;
  name: string;
  /** Accent of the artwork: glows, the detail's ambient light. */
  hex: string;
  /** CSS background of the swatch. */
  swatch: string;
  /** Light artwork (white base) rather than a dark one. */
  light?: boolean;
}

/** One downloadable file. The file is `/vitrine/full/<id>.png`. */
export interface Wallpaper {
  id: string;
  collection: WallpaperCollection;
  format: WallpaperFormat;
  background: WallpaperBackgroundId;
  color: WallpaperColorId;
  edition: WallpaperEdition;
}

/** Measured by scripts/build-vitrine.mjs (content/vitrine-assets.generated.ts). */
export interface WallpaperAsset {
  width: number;
  height: number;
  /** Size of the downloadable PNG. */
  bytes: number;
  previewWidth: number;
  previewHeight: number;
  blurDataURL: string;
}

export interface TeamMember {
  /** `null` while the member's details are still to come (placeholder card). */
  name: string | null;
  role: string | null;
  photo: {
    /** Path under /public, e.g. `/members/ana.jpg`. */
    src: string;
    /** Focal point as a CSS position; it stays in place when zoomed. */
    focus?: string;
    /** Zoom around the focal point, for loosely framed photos. */
    zoom?: number;
  } | null;
  /** Framing of the photo in small round avatars (hero window). */
  avatar?: { focus: string; zoom: number };
  /** Full LinkedIn profile URL. */
  linkedin?: string;
}

/** A photo in the "Eventos" mosaic and gallery. */
export interface EventPhoto {
  /** Stable key; the mosaic refers to photos by it. */
  id: string;
  /** Path under /public, e.g. `/events/devfest/foto.jpg`. */
  src: string;
  /** Event name, shown as the photo's chip. */
  event: string;
  alt: string;
  /** Focal point as a CSS position, kept in view when the photo is cropped. */
  focus?: string;
}

export type SocialPlatform = "instagram" | "whatsapp" | "discord" | "linktree";

export interface SocialLink {
  id: SocialPlatform;
  label: string;
  /** `null` until the official URL is provided; components hide such links. */
  href: string | null;
}

export type EventFormat = "presencial" | "online" | "hibrido";

// EventItem, ProjectItem and Testimonial are defined now and used in prompt 3.
export interface EventItem {
  id: string;
  title: string;
  /** ISO 8601 date (`2026-03-14` or full timestamp). */
  date: string;
  description: string;
  format: EventFormat;
  location?: string;
  href?: string;
  tags?: string[];
}

export interface ProjectItem {
  id: string;
  title: string;
  description: string;
  tags?: string[];
  href?: string;
  image?: { src: string; alt: string };
}

export interface Testimonial {
  id: string;
  quote: string;
  author: string;
  role?: string;
}
