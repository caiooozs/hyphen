import type { ComponentProps, ElementType } from "react";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const containerVariants = cva("mx-auto w-full px-gutter", {
  variants: {
    size: {
      narrow: "max-w-narrow",
      default: "max-w-content",
      wide: "max-w-wide",
    },
  },
  defaultVariants: { size: "default" },
});

type ContainerProps = ComponentProps<"div"> &
  VariantProps<typeof containerVariants> & { as?: ElementType };

export function Container({
  as: Tag = "div",
  size,
  className,
  ...props
}: ContainerProps) {
  return <Tag className={cn(containerVariants({ size }), className)} {...props} />;
}
