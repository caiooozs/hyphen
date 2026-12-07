/**
 * Central site configuration. Every "join" CTA on the site must read its
 * destination from `siteConfig.cta` — never hardcode the Linktree URL.
 */
export const siteConfig = {
  name: "Hyphen Community",
  shortName: "Hyphen",
  description:
    "Comunidade de tecnologia que acolhe jovens talentos e pessoas em transição de carreira: palestras, workshops, hackathons e calls de estudo para abrir portas na área tech.",
  // TODO: replace with the production URL once the domain is defined.
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://example.com",
  locale: "pt-BR",
  openGraphLocale: "pt_BR",
  // TODO: add a real 1200x630 image at public/og-image.png.
  ogImage: "/og-image.png",
  // Mirrors the `--color-navy` token. Kept here because `<meta name="theme-color">`
  // cannot read CSS variables.
  themeColor: "#0B1B3A",
  cta: {
    label: "Faça parte",
    href: "https://linktr.ee/hyphencommunity",
  },
} as const;
