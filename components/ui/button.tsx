import { Button as ButtonPrimitive } from "@base-ui/react/button"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"
import { SpecularLight } from "@/components/motion/specular-light"

/**
 * shadcn Button, extended for Hyphen. Colors come from semantic tokens, so the
 * same variant adapts to the surrounding `data-tone` (e.g. `primary` is electric
 * on light sections and sky on navy ones).
 *
 * Site pattern: every visible button is a Specular Button (React Bits): a rim
 * whose light glides toward the cursor (`.specular` in globals.css, moved by
 * <SpecularLight>, which these components render inside the button):
 *   - `primary`   → the main CTA: convex fill (ice into the tone's primary)
 *                   with a white specular rim (alias: `default`)
 *   - `glass`     → secondary actions: translucent glass with a specular rim,
 *                   adapts to light and dark tones (alias: `outline-on-dark`)
 *   - `secondary` → same glass, kept for shadcn compatibility
 *   - `on-dark`   → off-white fill, for dark/gradient surfaces
 * `outline`, `ghost`, `destructive` and `link` stay plain (menus, utilities).
 * Shape rule for the whole site: interactive controls are full pills, surfaces
 * (cards, windows) use rounded-2xl. Weight 500, as in the references.
 */
const primary =
  "specular specular-fill bg-linear-to-b from-[color-mix(in_oklab,var(--primary)_45%,var(--color-ice))] to-primary text-primary-foreground shadow-[inset_0_1px_0_rgb(255_255_255/0.45)] hover:brightness-105"

const glass =
  "specular bg-foreground/[0.04] text-foreground shadow-[0_10px_24px_-14px_rgb(2_6_23/0.45)] backdrop-blur-[2px] hover:bg-foreground/[0.08] aria-expanded:bg-foreground/[0.08]"

const buttonVariants = cva(
  "group/button inline-flex shrink-0 items-center justify-center gap-2 rounded-full border border-transparent bg-clip-padding text-sm font-medium whitespace-nowrap transition-[background-color,color,border-color,box-shadow,transform] duration-(--duration-fast) ease-out-quart outline-none select-none focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:ring-offset-2 focus-visible:ring-offset-background active:not-aria-[haspopup]:translate-y-px disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 [&_svg]:transition-transform [&_svg]:duration-(--duration-fast) hover:[&_svg]:translate-x-0.5",
  {
    variants: {
      variant: {
        default: primary,
        primary,
        glass,
        secondary: glass,
        "outline-on-dark": glass,
        "on-dark":
          "specular specular-fill bg-off-white text-navy hover:bg-ice",
        outline:
          "border-border bg-background hover:bg-muted hover:text-foreground aria-expanded:bg-muted aria-expanded:text-foreground",
        ghost:
          "hover:bg-muted hover:text-foreground aria-expanded:bg-muted aria-expanded:text-foreground",
        destructive:
          "bg-destructive/10 text-destructive hover:bg-destructive/20 focus-visible:border-destructive/40 focus-visible:ring-destructive/20",
        link: "text-primary underline-offset-4 hover:underline",
      },
      size: {
        default:
          "h-11 px-5 has-data-[icon=inline-end]:pr-4 has-data-[icon=inline-start]:pl-4",
        xs: "h-7 gap-1 px-2.5 text-xs [&_svg:not([class*='size-'])]:size-3",
        sm: "h-9 gap-1.5 px-4 text-[0.8125rem] [&_svg:not([class*='size-'])]:size-3.5",
        lg: "h-12 px-6 text-[0.9375rem]",
        icon: "size-11",
        "icon-xs": "size-7 [&_svg:not([class*='size-'])]:size-3",
        "icon-sm": "size-9",
        "icon-lg": "size-12",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

type ButtonVariant = VariantProps<typeof buttonVariants>["variant"]

const SPECULAR_VARIANTS = new Set<ButtonVariant>([
  "default",
  "primary",
  "glass",
  "secondary",
  "outline-on-dark",
  "on-dark",
])

/** Whether a variant gets the specular light layer (unset = `default`). */
function isSpecular(variant: ButtonVariant) {
  return SPECULAR_VARIANTS.has(variant ?? "default")
}

function Button({
  className,
  variant = "default",
  size = "default",
  children,
  ...props
}: ButtonPrimitive.Props & VariantProps<typeof buttonVariants>) {
  return (
    <ButtonPrimitive
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    >
      {children}
      {isSpecular(variant) ? <SpecularLight /> : null}
    </ButtonPrimitive>
  )
}

export { Button, buttonVariants, isSpecular }
