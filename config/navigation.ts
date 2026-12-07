import type { NavItem } from "@/types";

/** Anchor targets must match the `id` of the corresponding `<Section>`. */
export const navigation: readonly NavItem[] = [
  { label: "Início", href: "#inicio" },
  { label: "Sobre", href: "#sobre" },
  { label: "Comunidade", href: "#comunidade" },
  { label: "Equipe", href: "#equipe" },
  { label: "Eventos", href: "#eventos" },
  { label: "Canais", href: "#canais" },
];
