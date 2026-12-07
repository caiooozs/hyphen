import type { SocialLink } from "@/types";

/**
 * Only entries with a real URL are rendered — components must use
 * `getVisibleSocialLinks()`. Never invent URLs.
 */
// Official channels, as listed on the community's Linktree.
export const socialLinks: readonly SocialLink[] = [
  { id: "whatsapp", label: "WhatsApp", href: "https://chat.whatsapp.com/Gyh3bmFqZUVKlZ9KLTNROq" },
  { id: "instagram", label: "Instagram", href: "https://www.instagram.com/hyphencommunity" },
  { id: "discord", label: "Discord", href: "https://discord.gg/RK8qqKE2bn" },
  { id: "linktree", label: "Linktree", href: "https://linktr.ee/hyphencommunity" },
];

/** URL of one channel (null when it has none yet). */
export function getSocialHref(id: SocialLink["id"]): string | null {
  return socialLinks.find((link) => link.id === id)?.href ?? null;
}

export function getVisibleSocialLinks(): (SocialLink & { href: string })[] {
  return socialLinks.filter(
    (link): link is SocialLink & { href: string } => link.href !== null,
  );
}
