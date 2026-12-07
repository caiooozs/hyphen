import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { TextPlugin } from "gsap/TextPlugin";
import { useGSAP } from "@gsap/react";

/**
 * Single registration point for GSAP plugins. Components import `gsap`,
 * `ScrollTrigger` and `useGSAP` from here and never register plugins themselves.
 * Registration only happens in the browser.
 */
if (typeof window !== "undefined") {
  gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText, TextPlugin);
}

export { gsap, ScrollTrigger, SplitText, TextPlugin, useGSAP };
