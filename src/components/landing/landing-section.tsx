import type { JSX } from "solid-js";

export interface LandingSectionProps {
  id: string;
  title: string;
  /** Short text under the heading. */
  intro: JSX.Element;
  children: JSX.Element;
}

/** Heading, short text and one visual: the shape of every section of the landing page. */
export function LandingSection(props: LandingSectionProps) {
  return (
    <section
      id={props.id}
      aria-labelledby={`${props.id}-heading`}
      class="w-full space-y-6 border-t border-border pt-12 lg:pt-16"
    >
      <div class="space-y-2">
        <h2
          id={`${props.id}-heading`}
          class="max-w-[28ch] text-[24px] font-bold leading-[1.2] tracking-[-0.015em] text-foreground sm:text-[28px]"
        >
          {props.title}
        </h2>
        <p class="max-w-[72ch] text-[17px] leading-[1.6] text-muted-foreground">{props.intro}</p>
      </div>
      {props.children}
    </section>
  );
}

export const LINK_CLASS =
  "actus-link rounded-[4px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";
