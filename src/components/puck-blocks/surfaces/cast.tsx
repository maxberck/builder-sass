// The cast (Bavard signature, Anthropomorphic #7): the week's vegetables as a 1930s cartoon programme — each one drawn as a
// rubber-hose character (pie-cut eyes, hose arms, white gloves, big shoes), its role, its line, and the dish it plays in.
// Hover: brutal preset (ink press on the row).
export const BODIES = ["round", "long", "leaf", "bulb"] as const;

export type Body = (typeof BODIES)[number];

export const bodyOf = (v: unknown): Body => (BODIES.includes(v as Body) ? (v as Body) : "round");

const FILLS = ["fill-primary", "fill-ring", "fill-muted"];

/** One rubber-hose character. Stroke = currentColor (the ink); gloves and eye whites take the card colour. Decorative. */
export function Character({ body = "round", fill = 0, className = "h-28 w-24" }: { body?: Body; fill?: number; className?: string }) {
  const f = FILLS[fill % FILLS.length];
  const b = bodyOf(body);
  const shape = {
    round: <circle cx="40" cy="50" r="24" />,
    long: <rect x="27" y="16" width="26" height="62" rx="13" />,
    leaf: <path d="M40 26c16 0 27 10 27 25S56 76 40 76 13 66 13 51s11-25 27-25Z" />,
    bulb: <path d="M40 20c20 12 26 40 0 58C14 60 20 32 40 20Z" />,
  }[b];
  return (
    <svg aria-hidden viewBox="0 0 80 110" className={className}>
      <g stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        {/* hose arms and legs first, so the body overlaps their roots */}
        <path d="M18 52c-12 2-14 14-8 20M62 52c12-4 16-16 10-24" fill="none" />
        <path d="M33 74c-2 12-4 18-10 22M47 74c2 12 4 18 10 22" fill="none" />
        <ellipse cx="19" cy="98" rx="9" ry="5" className="fill-current" />
        <ellipse cx="61" cy="98" rx="9" ry="5" className="fill-current" />
        <g className={f}>{shape}</g>
        {b === "leaf" && <path d="M40 26c-6-10-2-18 0-20 2 2 6 10 0 20Zm0 0c-10-6-18-4-20-2 4 4 12 6 20 2Zm0 0c10-6 18-4 20-2-4 4-12 6-20 2Z" className="fill-ring" />}
        <circle cx="10" cy="74" r="6" className="fill-card" />
        <circle cx="72" cy="27" r="6" className="fill-card" />
        <ellipse cx="33" cy="45" rx="5" ry="7" className="fill-card" />
        <ellipse cx="47" cy="45" rx="5" ry="7" className="fill-card" />
      </g>
      {/* pie-cut pupils */}
      <path d="M33 43v5h-3a3 4 0 1 1 3-5Zm14 0v5h-3a3 4 0 1 1 3-5Z" className="fill-current" />
      <path d="M33 57c4 4 10 4 14 0" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  );
}
