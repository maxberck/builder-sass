import { ArrowRight } from "lucide-react";
import { ctaClass, rowAlign } from "@/components/puck-blocks/tokens/buttons";
import type { ShowcaseHeroProps } from "./ShowcaseHero";

// Shared by ShowcaseHero and its layout files (kept apart so neither file imports the other at runtime).
// onPrimary: the row sits on the primary section surface (not on a fixed card/light/dark panel), so a set style inverts.
export function Ctas({ p, center = false, onPrimary = false }: { p: ShowcaseHeroProps; center?: boolean; onPrimary?: boolean }) {
  return (
    <div className={`mt-8 flex flex-wrap gap-3 ${rowAlign(p.ctaAlign, center ? "justify-center" : "")}`}>
      {p.primaryLabel && (
        <a href={p.primaryHref} className={ctaClass(p.primaryStyle, "motion-cta inline-flex items-center gap-2 rounded-[var(--radius)] bg-primary px-6 py-3 font-medium text-primary-foreground hover:bg-primary/85", onPrimary)}>
          {p.primaryLabel}
          <ArrowRight className="size-4 rtl:-scale-x-100" aria-hidden />
        </a>
      )}
      {p.secondaryLabel && (
        <a href={p.secondaryHref} className={ctaClass(p.secondaryStyle, "rounded-[var(--radius)] border border-current/25 px-6 py-3 font-medium hover:bg-current/5", onPrimary)}>
          {p.secondaryLabel}
        </a>
      )}
    </div>
  );
}
