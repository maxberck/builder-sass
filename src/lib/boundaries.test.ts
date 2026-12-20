// Run: npx tsx src/lib/boundaries.test.ts
// Static server/client boundary audit: walks the import graph from every "use client" file and fails if it reaches a
// server-only module, the Prisma client, next/headers, or reads a non-public env var. `import "server-only"` makes
// next build fail on the same mistake; this test catches it without a build, plus the .gitignore secret patterns.
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { puckConfig } from "../config/puck.config";

const ROOT = resolve(import.meta.dirname, "../..");
const SRC = join(ROOT, "src");
const files = (dir: string): string[] =>
  readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    if (p === join(SRC, "generated")) return [];
    return statSync(p).isDirectory() ? files(p) : /\.tsx?$/.test(f) && !/\.test\.tsx?$/.test(f) ? [p] : [];
  });
const directive = (src: string, d: string) => new RegExp(`^(\\s*//.*\\n|\\s*/\\*[\\s\\S]*?\\*/\\s*)*\\s*["']${d}["']`).test(src);
const SERVER_ONLY = /^import ["']server-only["']/m;

// Value imports only (`import type` / `export type` are erased and never bundled).
const importsOf = (src: string) =>
  [...src.matchAll(/^\s*(?:import|export)\s+(?!type\s)(?:[^"';]*?\sfrom\s+)?["']([^"']+)["']/gm)].map((m) => m[1]);
function resolveImport(from: string, spec: string): string | null {
  const base = spec.startsWith("@/") ? join(SRC, spec.slice(2)) : spec.startsWith(".") ? resolve(dirname(from), spec) : null;
  if (!base) return null;
  for (const p of [base, `${base}.ts`, `${base}.tsx`, join(base, "index.ts"), join(base, "index.tsx")])
    if (existsSync(p) && statSync(p).isFile()) return p;
  return null;
}

const ENV_OK = /^(NEXT_PUBLIC_\w+|NODE_ENV)$/;
const clientRoots = files(SRC).filter((f) => directive(readFileSync(f, "utf8"), "use client"));
assert.ok(clientRoots.length >= 5, "found the client components");
const seen = new Set<string>();
const stack = clientRoots.map((f) => [f, relative(ROOT, f)] as const);
while (stack.length) {
  const [file, chain] = stack.pop()!;
  if (seen.has(file)) continue;
  seen.add(file);
  const src = readFileSync(file, "utf8");
  // A "use server" module reaches the client as a server-action reference, never as code.
  if (directive(src, "use server")) continue;
  assert.ok(!SERVER_ONLY.test(src), `server-only module bundled into the client: ${chain}`);
  for (const m of src.matchAll(/process\.env(?:\.(\w+)|\[["'](\w+)["']\])?/g)) {
    const name = m[1] ?? m[2];
    assert.ok(name && ENV_OK.test(name), `client-reachable ${relative(ROOT, file)} reads process.env.${name ?? "[dynamic]"} (${chain})`);
  }
  for (const spec of importsOf(src)) {
    assert.ok(!/(^|\/)generated\/prisma|^@prisma\/|^next\/headers$|^server-only$|^node:/.test(spec), `client-reachable import "${spec}": ${chain}`);
    // The editor and dashboard bundles never carry the demos' content (all 65 seeds): the page passes plain props.
    assert.ok(!(/^src\/(app\/(editor|dashboard)|components\/app)\//.test(chain) && /(^|\/)lib\/demo$|prisma\/restaurants/.test(spec)), `editor/dashboard client reaches the demo seeds: ${chain}`);
    const next = resolveImport(file, spec);
    if (next) stack.push([next, `${chain} -> ${relative(ROOT, next)}`]);
  }
}

// Sensitive modules carry the marker, so next build refuses them in a client bundle.
for (const f of ["auth", "authorization", "prisma", "rate-limit", "contact-messages", "site-admin", "media-store", "order-storage", "order-store", "atelier", "featured-styles", "style-access", "proposals", "accounts", "../app/editor/[siteId]/pages"])
  assert.match(readFileSync(join(SRC, "lib", `${f}.ts`), "utf8"), SERVER_ONLY, `src/lib/${f}.ts imports "server-only"`);
// style-keys.ts reaches client components (StyleCarousel): it must stay free of the demos' seed content.
assert.doesNotMatch(readFileSync(join(SRC, "lib/style-keys.ts"), "utf8"), /\blib\/demo\b|prisma\/restaurants|\.\/demo\b|prisma/, "style-keys.ts stays seed-free");

// Every server action file is a "use server" module.
for (const f of files(join(SRC, "app")).filter((f) => /\/actions\.ts$/.test(f)))
  assert.ok(directive(readFileSync(f, "utf8"), "use server"), `${relative(ROOT, f)} starts with "use server"`);
console.log(`boundaries ok (${clientRoots.length} client roots, ${seen.size} reachable files)`);

// .gitignore: secret and local files are ignored, the example env file is not, and no secret file is tracked.
const ignored = (p: string) => {
  try {
    execFileSync("git", ["check-ignore", "-q", "--no-index", p], { cwd: ROOT });
    return true;
  } catch {
    return false;
  }
};
for (const p of [".claude/rules/x.md", ".claude/skills/x/SKILL.md", "docs/x.md", "prisma/migrations/0/migration.sql"]) assert.ok(!ignored(p), `${p} stays committable`);
for (const p of [".env", ".env.local", ".env.production", ".env.bak", "a.pem", "a.key", "a.p12", "a.pfx", "a.sqlite", "a.db", "a.dump", "a.sql", "a.jks", "id_rsa", ".netrc", ".pgpass", "credentials.json", "service-account.json", ".claude/settings.local.json", "CLAUDE.local.md", ".vercel/x", "playwright-report/x", "test-results/x", "src/x/test-results/y"])
  assert.ok(ignored(p), `.gitignore covers ${p}`);
assert.ok(!ignored(".env.example"), ".env.example stays committable");
const tracked = execFileSync("git", ["ls-files"], { cwd: ROOT, encoding: "utf8" }).split("\n");
assert.deepEqual(tracked.filter((f) => /(^|\/)\.env(?!\.example$)|\.(pem|key|p12|pfx|sqlite|db|dump)$/.test(f)), [], "no secret file tracked");
assert.ok(!/^NEXT_PUBLIC_(?!APP_DOMAIN=)/m.test(readFileSync(join(ROOT, ".env.example"), "utf8")), ".env.example: NEXT_PUBLIC_APP_DOMAIN is the only public var");
console.log("gitignore ok");

// Fonts are self-hosted: one next/font/google call or remote font URL makes every cold build depend on the network again.
for (const f of [...files(SRC), join(SRC, "app/globals.css"), join(SRC, "app/fonts/extended.css")])
  assert.doesNotMatch(readFileSync(f, "utf8"), /["']next\/font\/google["']|fonts\.(googleapis|gstatic)\.com/, `${relative(ROOT, f)}: self-hosted fonts only`);
const fontCode = readFileSync(join(SRC, "app/fonts.ts"), "utf8") + readFileSync(join(SRC, "app/fonts/extended.css"), "utf8");
const fontRefs = new Set([...fontCode.matchAll(/([\w-]+\.woff2)/g)].map((m) => m[1]));
assert.deepEqual(readdirSync(join(SRC, "app/fonts")).filter((f) => f.endsWith(".woff2")).sort(), [...fontRefs].sort(), "every font file is declared, every declared file exists");
// extended.css joins a localFont family by name: a typo would silently drop its accents and kanji.
const families = new Set([...fontCode.matchAll(/prop: "font-family", value: "(\w+)"/g)].map((m) => m[1]));
for (const [, family] of fontCode.matchAll(/@font-face \{ font-family: "?(\w+)/g)) assert.ok(families.has(family), `extended.css: no localFont declares "${family}"`);
for (const [, family] of fontCode.matchAll(/fallback: \["(\w+) Fallback"\]/g)) assert.ok(fontCode.includes(`font-family: "${family} Fallback";`), `extended.css: no fallback face for "${family}"`);
console.log(`fonts ok (${families.size} families, ${fontRefs.size} files)`);

// Bootstrap admin credentials come from the environment only: no email, password literal or literal fallback in the seeds.
for (const f of ["prisma/seed.ts", "prisma/seed-restaurants.ts", "prisma/seed-guard.ts"]) {
  const src = readFileSync(join(ROOT, f), "utf8");
  assert.doesNotMatch(src, /[\w.+-]+@[\w-]+\.\w+/, `${f}: no hardcoded email`);
  assert.doesNotMatch(src, /hashPassword\(\s*["'`]|password\w*\s*[:=]\s*["'`]/i, `${f}: no hardcoded password`);
  assert.doesNotMatch(src, /(\?\?|\|\|)=?\s*["'`]/, `${f}: no literal fallback`);
}
assert.match(readFileSync(join(ROOT, "prisma/seed.ts"), "utf8"), /bootstrapAdminEmail\(process\.env\)[\s\S]*bootstrapAdminPassword\(process\.env\)/);
assert.match(readFileSync(join(ROOT, "prisma/seed-restaurants.ts"), "utf8"), /bootstrapAdminEmail\(process\.env\)/);
// The email is configurable, so neither seed may give sites or templates to a client account.
assert.match(readFileSync(join(ROOT, "prisma/seed.ts"), "utf8"), /admin\.role !== "ADMIN"\) throw[\s\S]*updateMany/);
assert.match(readFileSync(join(ROOT, "prisma/seed-restaurants.ts"), "utf8"), /where: \{ email, role: "ADMIN" \}/);
for (const line of ['BOOTSTRAP_ADMIN_EMAIL="admin@example.com"', 'BOOTSTRAP_ADMIN_PASSWORD="change-me-before-seeding"'])
  assert.ok(readFileSync(join(ROOT, ".env.example"), "utf8").split("\n").includes(line), `.env.example: ${line}`);
console.log("seed credentials ok");

// Puck field labels are read by restaurant owners: no parenthesis naming the layouts/variants that show the field.
type Field = { label?: string; options?: { value: unknown }[]; arrayFields?: Fields; objectFields?: Fields };
type Fields = Record<string, Field>;
const labelsOf = (fields: Fields = {}): string[] => Object.values(fields).flatMap((f) => [f.label ?? "", ...labelsOf(f.arrayFields), ...labelsOf(f.objectFields)]);
const leaks = (label: string, variants: string[]) => {
  const words: string[] = [...label.matchAll(/\(([^)]*)\)?/g)].flatMap((m) => m[1].toLowerCase().match(/[\p{L}\d-]+/gu) ?? []);
  return words.some((w) => ["layout", "variant", "but"].includes(w) || variants.some((v) => w === v || w === `${v}s`));
};
assert.ok(leaks("Lines (chalkboard, horizon)", ["horizon"]) && leaks("Brand (all but simple)", []) && !leaks("Prix (24 €)", ["horizon"]));
let labelCount = 0;
for (const [name, c] of [["root", puckConfig.root], ...Object.entries(puckConfig.components)] as [string, { fields?: Fields }][]) {
  const variants = ["layout", "variant"].flatMap((k) => c.fields?.[k]?.options ?? []).map((o) => String(o.value).toLowerCase());
  for (const label of labelsOf(c.fields)) {
    labelCount++;
    assert.ok(!leaks(label, variants), `${name}: field label lists internal variants: "${label}"`);
  }
}
assert.ok(labelCount > 500, "walked every block's fields");
console.log(`field labels ok (${labelCount})`);
