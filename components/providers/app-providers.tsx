"use client";

import type { ReactNode } from "react";
import { SmoothScrollProvider } from "./smooth-scroll-provider";

/** Client-side providers, kept out of layout.tsx so the layout stays a Server Component. */
export function AppProviders({ children }: { children: ReactNode }) {
  return <SmoothScrollProvider>{children}</SmoothScrollProvider>;
}
