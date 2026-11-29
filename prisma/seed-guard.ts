// The restaurant seed overwrites every demo page: refuse it on production unless the operator opts in explicitly.
export const CONFIRM_PRODUCTION = "--confirm-production";

export function seedRefusal(env: { NODE_ENV?: string }, argv: readonly string[]): string | null {
  if (env.NODE_ENV !== "production" || argv.includes(CONFIRM_PRODUCTION)) return null;
  return `NODE_ENV=production: this seed overwrites the 55 demo sites' pages. Re-run with \`npm run seed:restaurants -- ${CONFIRM_PRODUCTION}\` if that is intended.`;
}
