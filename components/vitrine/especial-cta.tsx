import { IconBrandWhatsapp } from "@tabler/icons-react";

import { cn } from "@/lib/utils";
import { vitrineContent } from "@/content/vitrine";
import type { WallpaperEntry } from "@/lib/vitrine/catalog";
import { buttonVariants } from "@/components/ui/button";
import { SpecularLight } from "@/components/motion/specular-light";

const copy = vitrineContent.especial;

/** wa.me link with the order message, or null while no number is set. */
export function especialWhatsappHref(example?: WallpaperEntry): string | null {
  if (!copy.whatsapp) return null;
  const reference = example ? `${example.backgroundInfo.name} ${example.colorInfo.name}` : undefined;
  return `https://wa.me/${copy.whatsapp}?text=${encodeURIComponent(copy.message(reference))}`;
}

/**
 * "Personalizar no WhatsApp": opens a chat with the order message (naming the
 * example on view, when there is one). Until the number is configured it
 * renders as an inactive "em breve" pill instead of a dead link.
 */
export function EspecialCta({
  example,
  size = "lg",
  className,
}: {
  example?: WallpaperEntry;
  size?: "default" | "lg";
  className?: string;
}) {
  const href = especialWhatsappHref(example);
  const classes = cn(buttonVariants({ variant: "primary", size }), className);

  if (!href) {
    return (
      // `!`: it sits in containers that re-enable pointer events on their children.
      <span aria-disabled="true" className={cn(classes, "pointer-events-none! opacity-55")}>
        <IconBrandWhatsapp aria-hidden="true" />
        {copy.pending}
      </span>
    );
  }

  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className={classes}>
      <IconBrandWhatsapp aria-hidden="true" />
      {copy.cta}
      <span className="sr-only">(abre o WhatsApp em nova aba)</span>
      <SpecularLight />
    </a>
  );
}
