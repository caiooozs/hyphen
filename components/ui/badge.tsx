import type { ComponentProps } from "react";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex w-fit items-center gap-1.5 rounded-sm border px-2 py-1 font-mono text-label font-medium whitespace-nowrap uppercase",
  {
    variants: {
      variant: {
        outline: "border-border text-muted-foreground",
        solid: "border-transparent bg-primary text-primary-foreground",
        soft: "border-transparent bg-ice text-navy",
        "on-dark": "border-off-white/25 text-off-white",
      },
    },
    defaultVariants: { variant: "outline" },
  },
);

/** Mono tag/label (event format, project stack, "temporary" markers…). */
function Badge({
  className,
  variant,
  ...props
}: ComponentProps<"span"> & VariantProps<typeof badgeVariants>) {
  return (
    <span
      data-slot="badge"
      className={cn(badgeVariants({ variant }), className)}
      {...props}
    />
  );
}

export { Badge, badgeVariants };
