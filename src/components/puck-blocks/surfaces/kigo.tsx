/** The red artist's seal (opening, footer, form): a square vermilion chop with one letter. */
export function Seal({ letter, className = "size-10 text-lg" }: { letter: string; className?: string }) {
  return <span aria-hidden className={`grid shrink-0 place-items-center border-2 border-ring bg-ring font-bold text-background ${className}`}>{letter.slice(0, 1)}</span>;
}

/** Bokashi: the graded Prussian-blue sky band of a woodblock print. */
export const BOKASHI = "bg-[linear-gradient(to_bottom,var(--primary),color-mix(in_oklab,var(--primary)_35%,var(--background))_55%,var(--background))]";
