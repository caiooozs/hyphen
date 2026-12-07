import type { ComponentProps, ElementType } from "react";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

/**
 * Semantic level (`as`) is independent from visual size (`size`).
 * Weights used: 700 (Heading) and 800 (Display).
 */
const displayVariants = cva("font-extrabold text-balance", {
  variants: {
    size: {
      hero: "text-hero",
      md: "text-display-md",
      lg: "text-display-lg",
      xl: "text-display-xl",
    },
  },
  defaultVariants: { size: "lg" },
});

const headingVariants = cva("font-bold text-balance", {
  variants: {
    size: {
      h1: "text-h1",
      h2: "text-h2",
      h3: "text-h3",
      h4: "text-h4",
    },
  },
  defaultVariants: { size: "h2" },
});

type HeadingTag = "h1" | "h2" | "h3" | "h4" | "h5" | "h6" | "p" | "div" | "span";

type DisplayProps = Omit<ComponentProps<"h1">, "color"> &
  VariantProps<typeof displayVariants> & { as?: HeadingTag };

type HeadingProps = Omit<ComponentProps<"h2">, "color"> &
  VariantProps<typeof headingVariants> & { as?: HeadingTag };

/** Very large expressive headline. Defaults to an `h1`. */
export function Display({ as = "h1", size, className, ...props }: DisplayProps) {
  const Tag = as as ElementType;
  return <Tag className={cn(displayVariants({ size }), className)} {...props} />;
}

/** Section / block heading. Defaults to an `h2` at `h2` size. */
export function Heading({ as = "h2", size, className, ...props }: HeadingProps) {
  const Tag = as as ElementType;
  return <Tag className={cn(headingVariants({ size }), className)} {...props} />;
}
