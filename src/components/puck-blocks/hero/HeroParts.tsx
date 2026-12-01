import { ArrowRight } from "lucide-react";
import type { ShowcaseHeroProps } from "./ShowcaseHero";

// Shared by ShowcaseHero and its layout files (kept apart so neither file imports the other at runtime).
export function Ctas({ p, center = false }: { p: ShowcaseHeroProps; center?: boolean }) {
  return (
    <div className={`mt-8 flex flex-wrap gap-3 ${center ? "justify-center" : ""}`}>
      {p.primaryLabel && (
        <a href={p.primaryHref} className="motion-cta inline-flex items-center gap-2 rounded-[var(--radius)] bg-primary px-6 py-3 font-medium text-primary-foreground hover:bg-primary/85">
          {p.primaryLabel}
          <ArrowRight className="size-4 rtl:-scale-x-100" aria-hidden />
        </a>
      )}
      {p.secondaryLabel && (
        <a href={p.secondaryHref} className="rounded-[var(--radius)] border border-current/25 px-6 py-3 font-medium hover:bg-current/5">
          {p.secondaryLabel}
        </a>
      )}
    </div>
  );
}

