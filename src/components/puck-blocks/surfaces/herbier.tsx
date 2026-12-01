// The herbarium (Carnet de Mouture signature, Botanical illustration): each flour as a specimen sheet — the grain drawn as a
// pen-and-ink plate (ear of wheat, spelt, rye or a buckwheat sprig), the Latin name in italics, a ruled herbarium label with
// the field, the harvest and the grind, and the bread it goes into. Sheets alternate plate-left / plate-right at lg.
// Hover: calm preset (hairline darkens, CTA underline).
export const EARS = ["froment", "epeautre", "seigle", "sarrasin"] as const;

export type EarShape = (typeof EARS)[number];

/** Pen-and-ink grain plate: stem, leaf and spikelets drawn from the shape (opening and footer reuse it). */
export function Ear({ shape = "froment", className = "" }: { shape?: EarShape; className?: string }) {
  const rows = shape === "seigle" ? 11 : shape === "epeautre" ? 7 : 9;
  const awn = shape === "seigle" ? 26 : shape === "froment" ? 10 : 0;
  const gap = shape === "epeautre" ? 16 : 11;
  return (
    <svg aria-hidden viewBox="0 0 120 300" className={`fill-none stroke-current ${className}`} strokeWidth="1.2" strokeLinecap="round">
      <path d="M60 296C60 230 58 180 60 140" />
      <path d="M60 230C40 215 30 195 34 170C46 188 54 205 60 220" />
      {shape === "sarrasin" ? (
        <g>
          {[[60, 70], [44, 88], [76, 92], [52, 112], [70, 120]].map(([x, y], i) => (
            <g key={i}>
              <path d={`M60 140Q${(60 + x) / 2} ${y + 30} ${x} ${y}`} />
              {[0, 72, 144, 216, 288].map((a) => <ellipse key={a} cx={x} cy={y - 5} rx="2.6" ry="5" transform={`rotate(${a} ${x} ${y})`} />)}
            </g>
          ))}
        </g>
      ) : (
        Array.from({ length: rows }, (_, i) => {
          const y = 136 - i * gap;
          const side = i % 2 ? 1 : -1;
          return (
            <g key={i}>
              <ellipse cx={60 + side * 7} cy={y} rx="6" ry={shape === "epeautre" ? 9 : 7} transform={`rotate(${side * 22} ${60 + side * 7} ${y})`} />
              {awn > 0 && <path d={`M${60 + side * 9} ${y - 6}l${side * 6} ${-awn}`} />}
            </g>
          );
        })
      )}
    </svg>
  );
}
