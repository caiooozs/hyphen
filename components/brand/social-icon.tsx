import {
  IconBrandDiscord,
  IconBrandInstagram,
  IconBrandLinkedin,
  IconBrandLinktree,
  IconBrandWhatsapp,
  type IconProps,
} from "@tabler/icons-react";

import type { SocialPlatform } from "@/types";

/**
 * Brand glyphs for the community's channels. lucide (the site's icon set)
 * no longer ships brand icons; Tabler draws them on the same 24px grid with
 * the same round 2px-style strokes, so they sit well next to lucide icons.
 */
const ICONS = {
  whatsapp: IconBrandWhatsapp,
  instagram: IconBrandInstagram,
  discord: IconBrandDiscord,
  linktree: IconBrandLinktree,
  linkedin: IconBrandLinkedin,
} as const;

export function SocialIcon({
  platform,
  ...props
}: IconProps & { platform: SocialPlatform | "linkedin" }) {
  const Icon = ICONS[platform];
  return <Icon aria-hidden="true" stroke={1.75} {...props} />;
}
