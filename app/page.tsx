import { Hero } from "@/components/hero/hero";
import { About } from "@/components/sections/about";
import { Channels } from "@/components/sections/channels";
import { Community } from "@/components/sections/community";
import { Events } from "@/components/sections/events";
import { Team } from "@/components/sections/team";

/**
 * Homepage. Section order follows config/navigation.ts (each section's `id`
 * is its anchor). Canais is last: it flows into the footer (app/layout.tsx).
 */
export default function Home() {
  return (
    <>
      <Hero />
      <About />
      <Community />
      <Team />
      <Events />
      <Channels />
    </>
  );
}
