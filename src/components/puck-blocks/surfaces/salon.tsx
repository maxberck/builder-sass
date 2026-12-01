// Gilt from theme tokens only: ring (gold) glinting on card, carved by a double inner rule.
export const GILT = "bg-[linear-gradient(135deg,var(--ring),var(--card)_22%,var(--ring)_45%,var(--muted)_70%,var(--ring))] p-2.5 sm:p-3";

// Damask wall: a soft repeating medallion in the muted token.
export const DAMASK = "bg-[radial-gradient(ellipse_14px_22px_at_50%_50%,color-mix(in_oklab,var(--ring)_14%,transparent)_60%,transparent_62%),radial-gradient(circle_at_0_0,color-mix(in_oklab,var(--ring)_10%,transparent)_8px,transparent_9px)] bg-[length:44px_56px]";

/** A Baroque C-scroll (the volute the restaurant is named after): stroke = currentColor, decorative. */
export function Scroll({ className = "h-6 w-24" }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 96 24" className={className}>
      <path fill="none" stroke="currentColor" strokeWidth="1.25" d="M2 12h30c6 0 8-8 3-9s-7 5-2 6M94 12H64c-6 0-8 8-3 9s7-5 2-6M40 12c3-6 13-6 16 0-3 6-13 6-16 0Z" />
    </svg>
  );
}
