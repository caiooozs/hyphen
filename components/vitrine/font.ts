import { Poppins } from "next/font/google";

/**
 * Poppins, the Vitrine's typeface (text and labels). Applied with the
 * `vitrine-type` scope in globals.css; the navbar and footer keep the site's
 * fonts. Only the weights in use: 400 body, 500 UI, 600 headings.
 */
export const poppins = Poppins({
  variable: "--font-poppins",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  display: "swap",
});
