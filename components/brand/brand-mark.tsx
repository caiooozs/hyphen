import { siteConfig } from "@/config/site";
import { cn } from "@/lib/utils";

/**
 * The words of the "Hyphen Community" lockup, in its official typography:
 * the wordmark in Controller Five (`font-brand`), the descriptor in Montserrat.
 */
export const brandLockup = {
  wordmark: siteConfig.shortName,
  descriptor: "Community",
} as const;

/**
 * "Hyphen Community" lockup set in type: "Community" sits under "Hyphen".
 * Inherits `currentColor`, so it works on any tone.
 *
 * TODO: when the official logo (SVG) arrives, replace the body of this
 * component with it; nothing else in the project needs to change.
 */
export function BrandMark({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex flex-col items-start gap-1.5 whitespace-nowrap",
        className,
      )}
    >
      <span className="font-brand text-lg leading-none md:text-xl md:leading-none">{brandLockup.wordmark}</span>
      <span className="font-sans text-[0.6875rem] leading-none font-medium tracking-[0.06em] opacity-70 md:text-xs md:leading-none">
        {brandLockup.descriptor}
      </span>
    </span>
  );
}
