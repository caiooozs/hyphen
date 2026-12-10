import type { NavItem } from "@/types";

/**
 * Anchor targets (`#…`) must match the `id` of a homepage `<Section>`; from
 * other routes they lead back to the homepage (components/ui/nav-link.tsx).
 * `/…` entries are routes of their own.
 */
export const navigation: readonly NavItem[] = [
  { label: "Início", href: "#inicio" },
  { label: "Sobre", href: "#sobre" },
  { label: "Comunidade", href: "#comunidade" },
  { label: "Equipe", href: "#equipe" },
  { label: "Eventos", href: "#eventos" },
  { label: "Canais", href: "#canais" },
  { label: "Vitrine", href: "/vitrine", highlight: true },
];
