/** Symmetric paper-cut rosette: eight petals around a ring (decorative). Petals in primary, heart in ring. */
export function Rosette({ className = "size-20" }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 100 100" className={className}>
      {Array.from({ length: 8 }, (_, i) => (
        <path key={i} d="M50 50C42 36 44 18 50 8c6 10 8 28 0 42Z" transform={`rotate(${i * 45} 50 50)`} className={i % 2 ? "fill-ring" : "fill-primary"} />
      ))}
      <circle cx="50" cy="50" r="12" className="fill-muted" />
      <circle cx="50" cy="50" r="6" className="fill-primary" />
    </svg>
  );
}

/** Cut-paper scallop band (bottom edge of a coloured strip): half circles punched in the background colour. */
export const SCALLOP = "h-4 bg-[radial-gradient(circle_at_50%_100%,var(--background)_8px,transparent_8.5px)] bg-[length:20px_16px]";
