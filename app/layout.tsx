import type { Metadata, Viewport } from "next";
import { Audiowide, JetBrains_Mono, Montserrat } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";

import "./globals.css";
import { siteConfig } from "@/config/site";
import { AppProviders } from "@/components/providers/app-providers";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";

// Only the weights actually used: 400 body, 500 UI, 600 headlines, 700/800 wordmark.
const montserrat = Montserrat({
  variable: "--font-montserrat",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
});

// The "Hyphen" wordmark. The official font is Controller Five (Dharma Type), a
// commercial font, so this is a stand-in with a similar rounded, technical
// shape until its licensed webfont file is added to the project.
// TODO: put the file in app/fonts/ and replace this call with
//   localFont({ src: "./fonts/ControllerFive.woff2", variable: "--font-brand-face", display: "swap" })
// (import localFont from "next/font/local"). Nothing else needs to change.
const brandFace = Audiowide({
  variable: "--font-brand-face",
  subsets: ["latin"],
  weight: "400",
  display: "swap",
});

// Technical labels: tags, map labels, footer headings.
const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
  weight: ["400", "500"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: {
    default: `${siteConfig.name} | Tecnologia que abre portas`,
    template: `%s | ${siteConfig.name}`,
  },
  description: siteConfig.description,
  applicationName: siteConfig.name,
  openGraph: {
    type: "website",
    locale: siteConfig.openGraphLocale,
    siteName: siteConfig.name,
    title: `${siteConfig.name} | Tecnologia que abre portas`,
    description: siteConfig.description,
    url: "/",
    images: [
      {
        // TODO: provide the real image (1200x630) at this path.
        url: siteConfig.ogImage,
        width: 1200,
        height: 630,
        alt: siteConfig.name,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: `${siteConfig.name} | Tecnologia que abre portas`,
    description: siteConfig.description,
    images: [siteConfig.ogImage],
  },
};

export const viewport: Viewport = {
  themeColor: siteConfig.themeColor,
  colorScheme: "light",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang={siteConfig.locale}
      className={`${montserrat.variable} ${jetbrainsMono.variable} ${brandFace.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">
        <a
          href="#conteudo"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-sm focus:bg-navy focus:px-4 focus:py-3 focus:text-sm focus:font-semibold focus:text-off-white"
        >
          Pular para o conteúdo
        </a>
        <AppProviders>
          <Navbar />
          <main id="conteudo" className="flex-1">
            {children}
          </main>
          <Footer />
        </AppProviders>
        {/* Vercel Web Analytics and Speed Insights: they only send data from
            Vercel deployments (in dev they just log to the console). */}
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
