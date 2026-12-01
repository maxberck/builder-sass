/** Cobalt tile pattern: quarter circles meeting at the joints + a ring in each tile (border bands, footer, hero frame). */
export const TILEWORK =
  "bg-[radial-gradient(circle_at_0_0,var(--primary)_0_16%,transparent_17%),radial-gradient(circle_at_100%_0,var(--primary)_0_16%,transparent_17%),radial-gradient(circle_at_0_100%,var(--primary)_0_16%,transparent_17%),radial-gradient(circle_at_100%_100%,var(--primary)_0_16%,transparent_17%),radial-gradient(circle,transparent_0_20%,var(--primary)_21%_25%,transparent_26%)] bg-card bg-[length:44px_44px]";

/** Four cobalt quarter-circles in the corners of a tile (decorative). */
export function TileCorners() {
  return (
    <>
      {["top-0 left-0 rounded-br-full", "top-0 right-0 rounded-bl-full", "bottom-0 left-0 rounded-tr-full", "bottom-0 right-0 rounded-tl-full"].map((c) => (
        <span key={c} aria-hidden className={`absolute size-5 bg-primary/80 ${c}`} />
      ))}
    </>
  );
}
