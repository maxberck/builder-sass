/** Four photo-mount corners on the parent (which must be `relative`). Colour = currentColor. */
export function PhotoCorners({ className = "text-foreground/75" }: { className?: string }) {
  const c = "absolute size-5 bg-current sm:size-6";
  return (
    <span aria-hidden data-ornament="" className={className}>
      <span className={`${c} -top-1.5 -left-1.5 [clip-path:polygon(0_0,100%_0,0_100%)]`} />
      <span className={`${c} -top-1.5 -right-1.5 [clip-path:polygon(0_0,100%_0,100%_100%)]`} />
      <span className={`${c} -bottom-1.5 -left-1.5 [clip-path:polygon(0_0,100%_100%,0_100%)]`} />
      <span className={`${c} -right-1.5 -bottom-1.5 [clip-path:polygon(100%_0,100%_100%,0_100%)]`} />
    </span>
  );
}
