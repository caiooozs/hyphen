import type { AnchorHTMLAttributes } from "react";
import type { VariantProps } from "class-variance-authority";
import Link from "next/link";

import { cn } from "@/lib/utils";
import { buttonVariants, isSpecular } from "@/components/ui/button";
import { SpecularLight } from "@/components/motion/specular-light";
import { AnchorLink } from "@/components/ui/anchor-link";

type ButtonLinkProps = Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href"> &
  VariantProps<typeof buttonVariants> & { href: string };

const EXTERNAL = /^(?:[a-z][a-z0-9+.-]*:|\/\/)/i;

/**
 * Button-styled link. External URLs open in a new tab with
 * `rel="noopener noreferrer"`, `#anchors` use smooth scrolling, anything else
 * goes through next/link.
 */
export function ButtonLink({
  href,
  variant,
  size,
  className,
  children,
  ...props
}: ButtonLinkProps) {
  const classes = cn(buttonVariants({ variant, size }), className);
  const light = isSpecular(variant) ? <SpecularLight /> : null;

  if (href.startsWith("#")) {
    return (
      <AnchorLink href={href as `#${string}`} className={classes} {...props}>
        {children}
        {light}
      </AnchorLink>
    );
  }

  if (EXTERNAL.test(href)) {
    const isWeb = /^(?:https?:)?\/\//i.test(href);
    return (
      <a
        href={href}
        className={classes}
        {...(isWeb ? { target: "_blank", rel: "noopener noreferrer" } : {})}
        {...props}
      >
        {children}
        {isWeb && <span className="sr-only"> (abre em nova aba)</span>}
        {light}
      </a>
    );
  }

  return (
    <Link href={href} className={classes} {...props}>
      {children}
      {light}
    </Link>
  );
}
