import type { ComponentProps } from "react";
import { cva } from "class-variance-authority";

import { cn } from "@/lib/utils";

export type SectionTone = "light" | "ice" | "navy" | "gradient";

const sectionVariants = cva(
  // `scroll-mt` is the single source for the navbar offset (Lenis + native anchors).
  "relative isolate scroll-mt-(--navbar-offset) bg-background text-foreground focus:outline-none",
  {
    variants: {
      tone: {
        light: "",
        ice: "",
        navy: "",
        gradient: "bg-brand-gradient",
      },
      spacing: {
        default: "py-section",
        sm: "py-section-sm",
        none: "",
      },
    },
    defaultVariants: { tone: "light", spacing: "default" },
  },
);

type SectionProps = Omit<ComponentProps<"section">, "id"> & {
  /** Required: it is the anchor target for navigation. */
  id: string;
  tone?: SectionTone;
  spacing?: "default" | "sm" | "none";
};

/**
 * Semantic `<section>`. `tone` sets `data-tone`, which re-scopes the semantic
 * color variables, so any text/shadcn component inside adapts automatically.
 */
export function Section({
  id,
  tone = "light",
  spacing,
  className,
  ...props
}: SectionProps) {
  return (
    <section
      id={id}
      data-tone={tone}
      className={cn(sectionVariants({ tone, spacing }), className)}
      {...props}
    />
  );
}
