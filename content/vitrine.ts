import type {
  Wallpaper,
  WallpaperBackground,
  WallpaperBackgroundId,
  WallpaperCollection,
  WallpaperColor,
  WallpaperColorId,
  WallpaperEdition,
  WallpaperFormat,
} from "@/types";

/**
 * Vitrine catalog: every wallpaper with its tags. The files live in
 * public/vitrine/full/<id>.png (originals) and public/vitrine/preview/<id>.webp;
 * their sizes come from content/vitrine-assets.generated.ts. To add one, see
 * docs/vitrine-assets.md.
 */

export const vitrineContent = {
  metadata: {
    title: "Vitrine de wallpapers",
    description:
      "Wallpapers oficiais da Hyphen Community para PC e celular. Escolha o fundo, troque a cor e baixe em PNG, de graça.",
  },
  hero: {
    /** The second part renders highlighted. */
    heading: ["Wallpapers", "da Hyphen."],
    text: "Escolha um fundo, troque a cor e veja ele se transformar na hora. Em alta resolução e de graça, para PC e celular.",
    cta: "Ver wallpapers",
  },
  /** Edição Especial: custom wallpapers made to order and paid. The ones in
   *  the catalog are examples, with no download. */
  especial: {
    /** WhatsApp for orders: digits only, with country and area code, e.g.
     *  "5581999999999". TODO: the user's number; while null the CTA shows as
     *  "em breve" and links nowhere. */
    whatsapp: "+558197208697",
    price: "R$ 5",
    priceNote: "por wallpaper personalizado",
    example: "Exemplo",
    cta: "Personalizar no WhatsApp",
    pending: "WhatsApp em breve",
    title: "Um wallpaper da Hyphen só seu",
    text: "A Edição Especial é feita sob encomenda: você escolhe as cores, o fundo e os detalhes, e a gente cria do jeito que você quiser.",
    note: "Os wallpapers desta coleção são exemplos e não estão disponíveis para download.",
    specs: { type: "Tipo", typeValue: "Sob encomenda", price: "Valor" },
    /** Opening message of the WhatsApp chat; `reference` names the example on view. */
    message: (reference?: string) =>
      `Olá! Vim pela Vitrine da Hyphen e quero um wallpaper personalizado${
        reference ? ` (como o exemplo ${reference})` : ""
      }.`,
  },
  catalog: {
    id: "wallpapers",
    title: "Todos os wallpapers",
    filters: {
      label: "Filtrar wallpapers",
      format: "Formato",
      background: "Fundo",
      color: "Cor",
      all: "Todos",
      formats: { desktop: "PC", mobile: "Celular" } satisfies Record<
        WallpaperFormat,
        string
      >,
      clear: "Limpar filtros",
      count: (n: number) => `${n} ${n === 1 ? "wallpaper" : "wallpapers"}`,
      empty: "Nenhum wallpaper com essa combinação.",
    },
    sections: {
      classica: {
        title: "PC",
        text: "Os quatro fundos da Hyphen em dez cores, com ou sem a assinatura.",
      },
      celular: {
        title: "Celular",
        text: "Três desenhos pensados para a tela do celular, em azul, light e dark.",
      },
      especial: {
        title: "Edição Especial",
        text: "Wallpapers personalizados, feitos do seu jeito. Os de baixo são exemplos.",
      },
    } satisfies Record<WallpaperCollection, { title: string; text: string }>,
  },
  detail: {
    description:
      "Escolha o fundo e a cor do wallpaper e baixe o arquivo em PNG.",
    close: "Fechar",
    background: "Fundo",
    color: "Cor",
    edition: "Assinatura",
    editions: {
      simbolo: "Só o símbolo",
      assinatura: "Com assinatura",
    } satisfies Record<WallpaperEdition, string>,
    format: "Formato",
    formats: { desktop: "PC", mobile: "Celular" } satisfies Record<
      WallpaperFormat,
      string
    >,
    unavailable: "Indisponível nesta combinação",
    specs: { resolution: "Resolução", ratio: "Proporção", file: "Arquivo" },
    download: "Baixar PNG",
    copyLink: "Copiar link",
    copied: "Link copiado",
    collections: {
      classica: "Coleção Clássica",
      celular: "Coleção Celular",
      especial: "Edição Especial",
    } satisfies Record<WallpaperCollection, string>,
    announce: (background: string, color: string) =>
      `Fundo ${background}, cor ${color}`,
  },
} as const;

export const backgrounds: readonly WallpaperBackground[] = [
  {
    id: "have-tech",
    name: "Have Tech",
    description:
      "Ondas de cromo líquido dobrando sobre uma malha wireframe. O ponto onde o metal encontra o digital.",
  },
  {
    id: "lago-tech",
    name: "Lago Tech",
    description:
      "Correntes de luz que escorrem em volta do símbolo, como a superfície de um lago em movimento.",
  },
  {
    id: "planet-have",
    name: "Planet Have",
    description:
      "Um horizonte planetário com órbitas e poeira estelar. A Hyphen em escala espacial.",
  },
  {
    id: "vidros-ios",
    name: "Vidros iOS",
    description:
      "Lâminas de vidro canelado, inspiradas no iOS, que refratam a luz em faixas verticais.",
  },
  {
    id: "cristal",
    name: "Cristal",
    description: "Fitas de vidro transparente que se entrelaçam em volta do H.",
  },
  {
    id: "seda",
    name: "Seda",
    description:
      "Dobras suaves de luz, como seda, atravessando a tela de ponta a ponta.",
  },
];

/** Luminous liquid-glass orb for a swatch: highlight, body and shadow tones. */
const orb = (high: string, body: string, low: string) =>
  [
    // Crisp specular pinpoint glint
    `radial-gradient(circle at 30% 24%, #ffffff 0%, rgb(255 255 255 / 0.88) 7%, rgb(255 255 255 / 0) 21%)`,
    // Internal bottom-right caustic refraction glow
    `radial-gradient(circle at 75% 78%, ${high} 0%, color-mix(in oklab, ${body} 65%, transparent) 24%, transparent 54%)`,
    // Soft upper lens bloom
    `radial-gradient(circle at 34% 30%, color-mix(in oklab, ${high} 78%, white) 0%, transparent 45%)`,
    // Deep glass body
    `radial-gradient(circle at 44% 42%, ${body} 0%, color-mix(in oklab, ${body} 65%, ${low}) 58%, ${low} 100%)`,
  ].join(", ");

export const colors: readonly WallpaperColor[] = [
  {
    id: "azul",
    name: "Azul Hyphen",
    hex: "#3166f0",
    swatch: orb("#a9c1ff", "#2563eb", "#071a5c"),
  },
  {
    id: "dark",
    name: "Dark",
    hex: "#c3c7d2",
    swatch: orb("#e2e8f0", "#475063", "#05070c"),
  },
  {
    id: "light",
    name: "Light",
    hex: "#5b8cf5",
    light: true,
    swatch: orb("#ffffff", "#d6e2ff", "#4a80f0"),
  },
  {
    id: "roxo",
    name: "Roxo",
    hex: "#9446e6",
    swatch: orb("#e6c8ff", "#8b3dd6", "#24063d"),
  },
  {
    id: "rosa",
    name: "Rosa",
    hex: "#e53a95",
    swatch: orb("#ffc8e6", "#d6338f", "#3d0624"),
  },
  {
    id: "vermelho",
    name: "Vermelho",
    hex: "#e8414a",
    swatch: orb("#ffcaca", "#d63a40", "#3d080a"),
  },
  {
    id: "laranja",
    name: "Laranja",
    hex: "#ea7433",
    swatch: orb("#ffd9c0", "#d9692f", "#3d1806"),
  },
  {
    id: "amarelo",
    name: "Amarelo",
    hex: "#e3c234",
    swatch: orb("#fff3c0", "#d4b22e", "#3b2f06"),
  },
  {
    id: "verde",
    name: "Verde",
    hex: "#47d841",
    swatch: orb("#ccffc8", "#3fcb3c", "#093d06"),
  },
  {
    id: "agua",
    name: "Água",
    hex: "#30d0d6",
    swatch: orb("#c8fcff", "#2fc4c9", "#05373d"),
  },
  {
    id: "lilas",
    name: "Lilás",
    hex: "#9497ea",
    light: true,
    swatch: orb("#ffffff", "#cacdf4", "#8287dc"),
  },
  {
    id: "lilas-noturno",
    name: "Lilás Noturno",
    hex: "#8f93f0",
    swatch: orb("#e4e5ff", "#7b7fd1", "#0b0c24"),
  },
];

const pc = (
  background: WallpaperBackgroundId,
  color: WallpaperColorId,
  edition: WallpaperEdition = "simbolo",
): Wallpaper => ({
  id: `pc-${background}-${color}${edition === "assinatura" ? "-assinatura" : ""}`,
  collection: "classica",
  format: "desktop",
  background,
  color,
  edition,
});

const cel = (
  background: WallpaperBackgroundId,
  color: WallpaperColorId,
): Wallpaper => ({
  id: `cel-${background}-${color}`,
  collection: "celular",
  format: "mobile",
  background,
  color,
  edition: "simbolo",
});

const especial = (
  format: WallpaperFormat,
  color: WallpaperColorId,
): Wallpaper => ({
  id: `especial-${format === "desktop" ? "pc" : "cel"}-${color}`,
  collection: "especial",
  format,
  background: "vidros-ios",
  color,
  edition: "simbolo",
});

const BRAND_BACKGROUNDS = [
  "have-tech",
  "lago-tech",
  "planet-have",
  "vidros-ios",
] as const;
const each = (fn: (background: WallpaperBackgroundId) => Wallpaper) =>
  BRAND_BACKGROUNDS.map(fn);

/**
 * Grid order. PC rows go color by color (four backgrounds each), so at four
 * columns every row is one color; Dark has the symbol-only version on two
 * backgrounds only, so it closes the list. Celular is a 3×3 matrix: rows are
 * colors, columns are designs.
 */
export const wallpapers: readonly Wallpaper[] = [
  ...each((bg) => pc(bg, "azul", "assinatura")),
  ...each((bg) => pc(bg, "azul")),
  ...each((bg) => pc(bg, "dark", "assinatura")),
  ...each((bg) => pc(bg, "light", "assinatura")),
  ...each((bg) => pc(bg, "light")),
  ...(
    ["roxo", "rosa", "vermelho", "laranja", "amarelo", "verde", "agua"] as const
  ).flatMap((color) => each((bg) => pc(bg, color))),
  pc("lago-tech", "dark"),
  pc("vidros-ios", "dark"),

  ...(["azul", "light", "dark"] as const).flatMap((color) =>
    (["vidros-ios", "cristal", "seda"] as const).map((bg) => cel(bg, color)),
  ),

  especial("desktop", "lilas"),
  especial("desktop", "lilas-noturno"),
  especial("mobile", "lilas"),
  especial("mobile", "lilas-noturno"),
];
