/** Op Art stripes at a given period (px), black on the page colour. Opening, footer and form reuse the class builder. */
export const stripes = (px: number, angle = 90) =>
  ({ backgroundImage: `repeating-linear-gradient(${angle}deg,var(--foreground) 0 ${px / 2}px,var(--background) ${px / 2}px ${px}px)` });
