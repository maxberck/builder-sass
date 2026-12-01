// Four shards that tile the box exactly; each gets its own offset and tone so the photo reads as seen from four sides.
const SHARDS = [
  ["[clip-path:polygon(0_0,58%_0,42%_55%,0_70%)]", "translate-x-[-6px] translate-y-[-4px] grayscale"],
  ["[clip-path:polygon(58%_0,100%_0,100%_45%,42%_55%)]", "translate-x-[5px] translate-y-[-6px] sepia-[.55]"],
  ["[clip-path:polygon(0_70%,42%_55%,62%_100%,0_100%)]", "translate-x-[-4px] translate-y-[5px] sepia-[.3] contrast-125"],
  ["[clip-path:polygon(42%_55%,100%_45%,100%_100%,62%_100%)]", "translate-x-[6px] translate-y-[4px]"],
] as const;

/** A photo cut into four shifted shards (opening, signature). Only the first copy carries the alt text. */
export function FacetPhoto({ src, alt, className = "aspect-[4/3]" }: { src: string; alt: string; className?: string }) {
  return (
    <div className={`relative overflow-hidden bg-muted ${className}`}>
      {SHARDS.map(([clip, look], k) => (
        // eslint-disable-next-line @next/next/no-img-element -- arbitrary client URLs
        <img key={k} src={src} alt={k ? "" : alt} aria-hidden={k ? true : undefined} loading="lazy" className={`absolute inset-0 size-full object-cover ${clip} ${look}`} />
      ))}
      <svg aria-hidden data-ornament="" viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 size-full">
        <path d="M58 0 42 55 0 70M42 55l58-10M42 55l20 45" fill="none" className="stroke-foreground" strokeWidth="0.6" vectorEffect="non-scaling-stroke" />
      </svg>
    </div>
  );
}
