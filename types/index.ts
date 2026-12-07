export interface NavItem {
  label: string;
  /** In-page anchor, e.g. `#sobre`. */
  href: `#${string}`;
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
