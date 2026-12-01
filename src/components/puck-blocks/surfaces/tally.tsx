/** One sprayed group: up to four uprights, the fifth mark slashes across them. Stroke = currentColor. */
export function TallyGroup({ n, className = "h-9 w-11" }: { n: number; className?: string }) {
  return (
    <svg aria-hidden data-ornament="" viewBox="0 0 44 36" className={className}>
      <g fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round">
        {Array.from({ length: Math.min(4, n) }, (_, i) => <path key={i} d={`M${7 + i * 9} ${4 + (i % 2)}v${27 - (i % 2) * 2}`} />)}
        {n === 5 && <path d="M2 28 42 7" />}
      </g>
    </svg>
  );
}

/** Paint drips under a sprayed word (decorative, fixed lengths so server and client agree). */
export function Drips({ className = "text-primary" }: { className?: string }) {
  return (
    <span aria-hidden data-ornament="" className={`flex h-8 gap-[7%] pl-[4%] ${className}`}>
      {[60, 100, 35, 80, 20, 70].map((h, i) => <span key={i} className="w-1.5 rounded-b-full bg-current" style={{ height: `${h}%` }} />)}
    </span>
  );
}
