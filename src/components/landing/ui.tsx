import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

// Shared by the landing (src/app/page.tsx), /demos and the dashboards. Business copy stays in LANDING_CONTENT; only the
// brand is here because all of them need it. Client components import this file: keep it free of seed data and themes
// (the demo cards live in DemoCard.tsx).
export const BRAND = { name: "Socle", tagline: "Studio de sites B2B" }; // PLACEHOLDER brand name

export const focus = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current";
// `wipe` (globals.css): left-to-right inverted fill on hover/focus, 2px press inset. Wrap the label in <Fill>.
// `--wipe` sets the fill colour, `--wipe-ink` the text on it (defaults: foreground / background).
export const chip = `wipe inline-flex items-center gap-1.5 min-h-7 border border-current px-2 py-0.5 font-mono text-xs lowercase ${focus}`;
export const chipOnDark = "[--wipe:var(--background)] [--wipe-ink:var(--foreground)]";
export const chipInverse = cn(chip, "bg-foreground text-background", chipOnDark);
/** Chip that shows a state: current page (nav) or pressed filter. Taller than `chip`: it is a main touch target. */
export const chipState = cn(chip, "min-h-9 px-2.5 aria-pressed:bg-foreground aria-pressed:text-background aria-pressed:[--wipe:var(--background)] aria-pressed:[--wipe-ink:var(--foreground)] aria-[current=page]:bg-foreground aria-[current=page]:text-background aria-[current=page]:[--wipe:var(--background)] aria-[current=page]:[--wipe-ink:var(--foreground)]");
export const btnDark = `wipe inline-flex h-12 items-center justify-center border border-foreground bg-foreground px-6 font-medium text-background [--wipe:var(--background)] [--wipe-ink:var(--foreground)] ${focus}`;
export const btnLine = `wipe inline-flex h-12 items-center justify-center border border-foreground px-6 font-medium ${focus}`;
export const link = `draw inline-block w-fit py-1 ${focus}`;
/** `link` with a resting underline, for rows where nothing else says it is a link. */
export const textLink = cn(link, "underline decoration-foreground/30 underline-offset-4");

/** Label of a `wipe` control, plus its inverted twin that the fill reveals. */
export function Fill({ children }: { children: ReactNode }) {
  return (
    <>
      {children}
      <span aria-hidden className="wipe-fill">{children}</span>
    </>
  );
}

export function SectionTitle({ id, heading, tail, invert, as: H = "h2" }: { id: string; heading: string; tail: string; invert?: boolean; as?: "h1" | "h2" }) {
  return (
    <H id={id} className="text-3xl font-bold tracking-tight text-cobalt sm:text-4xl">
      {heading}{" "}
      <span className={`font-mono text-sm font-normal uppercase tracking-wider ${invert ? "text-background/75" : "text-muted-foreground"}`}>
        {tail}
      </span>
    </H>
  );
}
