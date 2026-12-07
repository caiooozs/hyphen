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
 * "Hyphen Community" lockup set in type, on one line: "Community" sits next
 * to "Hyphen", on its baseline. Inherits `currentColor`, so it works on any
 * tone.
 *
 * TODO: when the official logo (SVG) arrives, replace the body of this
 * component with it; nothing else in the project needs to change.
 */
export function BrandMark({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-baseline gap-[0.34em] text-lg leading-none whitespace-nowrap md:text-xl",
        className,
      )}
    >
      <span className="font-brand">{brandLockup.wordmark}</span>
      <span className="font-sans text-[0.8em] font-medium opacity-75">
        {brandLockup.descriptor}
      </span>
    </span>
  );
}
