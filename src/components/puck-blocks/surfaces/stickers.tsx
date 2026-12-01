export const FACES = ["smile", "sleepy", "wink"] as const;

export type Mood = (typeof FACES)[number];

/** A tiny face: two eyes, blush, mouth. Stroke = currentColor, decorative. */
export function Face({ mood = "smile", className = "h-8 w-14" }: { mood?: Mood; className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 56 32" className={className}>
      <g fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
        {mood === "sleepy" ? <path d="M12 12q4 3 8 0M36 12q4 3 8 0" /> : <circle cx="16" cy="12" r="1.8" fill="currentColor" />}
        {mood === "wink" && <path d="M36 12q4-3 8 0" />}
        {mood === "smile" && <circle cx="40" cy="12" r="1.8" fill="currentColor" />}
        <path d="M24 20q4 4 8 0" />
      </g>
      <ellipse cx="9" cy="20" rx="4" ry="2.5" className="fill-primary/35" />
      <ellipse cx="47" cy="20" rx="4" ry="2.5" className="fill-primary/35" />
    </svg>
  );
}
