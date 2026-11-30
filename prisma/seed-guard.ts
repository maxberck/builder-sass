// The restaurant seed overwrites every demo page: refuse it on production unless the operator opts in explicitly.
export const CONFIRM_PRODUCTION = "--confirm-production";

export function seedRefusal(env: { NODE_ENV?: string }, argv: readonly string[]): string | null {
  if (env.NODE_ENV !== "production" || argv.includes(CONFIRM_PRODUCTION)) return null;
  return `NODE_ENV=production: this seed overwrites the 65 demo sites' pages. Re-run with \`npm run seed:restaurants -- ${CONFIRM_PRODUCTION}\` if that is intended.`;
}

type Env = Record<string, string | undefined>;

function required(env: Env, name: string): string {
  const value = env[name];
  if (!value?.trim()) throw new Error(`${name} is not set: add it to .env (see .env.example), then run the seed again.`);
  return value;
}

/** Email of the bootstrap admin, normalised like every stored email. */
export function bootstrapAdminEmail(env: Env): string {
  return required(env, "BOOTSTRAP_ADMIN_EMAIL").trim().toLowerCase();
}

/** Initial password of the bootstrap admin (must be changed at first login). The .env.example placeholder is public, so it is refused. */
export function bootstrapAdminPassword(env: Env): string {
  const value = required(env, "BOOTSTRAP_ADMIN_PASSWORD");
  if (/change-me/i.test(value)) throw new Error("BOOTSTRAP_ADMIN_PASSWORD is still the .env.example placeholder: set your own value in .env, then run the seed again.");
  return value;
}
