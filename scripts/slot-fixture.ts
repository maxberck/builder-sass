// WRITES to the database (one Page row, slug "/composition", on the admin site given by --site). Run by the user only:
//   npx tsx --env-file=.env scripts/slot-fixture.ts --site <id>
// Then: SLOT_SITE=<id> npx tsx --conditions=react-server --env-file=.env e2e/slots.e2e.ts
// Afterwards: npx tsx --env-file=.env scripts/slot-fixture.ts --site <id> --delete   (removes /composition only)
// Refuses without --site, on a template, client-owned or domain-holding site, or when a database host has `prod`/`production` as a name segment. Prints the host before writing.
import { buildPage, validatePage, type BlockSpec } from "../src/lib/puck-builder";

export const FIXTURE_SLUG = "/composition";
export const FIXTURE_PREFIX = "slotfx";

/** The `--site` value, or throws (a fixture never guesses which site to write to). */
export function siteArg(argv: string[]): string {
  const i = argv.indexOf("--site");
  const id = i >= 0 ? argv[i + 1] : undefined;
  if (!id || id.startsWith("--")) throw new Error("--site <id> est obligatoire");
  return id;
}

/** Throws on a template: clones copy every page of it and the fixture is written published. */
export function assertNotTemplate(site: { isTemplate: boolean }, siteId: string): void {
  if (site.isTemplate) throw new Error(`Le site ${siteId} est un modèle (isTemplate) : la page de test serait clonée et publiée sur la démo`);
}

/** Throws when the site serves a custom domain: the fixture is written published and would go live there. */
export function assertNoDomain(site: { domains: unknown[] }, siteId: string): void {
  if (site.domains.length) throw new Error(`Le site ${siteId} a un domaine : la page de test y serait publique. Choisissez un site d'admin sans domaine`);
}

/** Host of a connection string; throws when a `-`, `.` or `_` separated segment of it is `prod` or `production`. */
export function safeHost(url: string | undefined): string {
  if (!url) throw new Error("DATABASE_URL manquante");
  let host: string;
  try {
    host = new URL(url).hostname.toLowerCase();
  } catch {
    throw new Error("URL de base illisible");
  }
  if (host.split(/[-._]/).some((s) => s === "prod" || s === "production")) throw new Error(`Hôte refusé (prod) : ${host}`);
  return host;
}

// Two Bands: a Grid (Media + Prose), then a Split (aside first on a phone). The image path need not exist: the <img> is what the e2e clicks.
const IMG = "/e2e-slot-1.png";
export const fixtureItems = (): BlockSpec[] => [
  ["Navbar", {}],
  ["Band", { content: [["Grid", { items: [["Media", { image: IMG, alt: "Photo" }], ["Prose", { heading: "Titre de la grille", body: "Texte de la grille." }]] }]] }],
  ["Band", {
    content: [["Split", {
      mobile: "aside-first",
      main: [["Media", { image: IMG, alt: "Photo latérale" }]],
      aside: [["Prose", { heading: "Titre latéral", body: "Texte latéral." }]],
    }]],
  }],
  ["Footer", {}],
];

async function main() {
  const siteId = siteArg(process.argv);
  // Both URLs are checked; the write goes through the one Prisma CLI would use.
  for (const u of [process.env.DATABASE_URL, process.env.DIRECT_URL]) if (u) safeHost(u);
  const write = process.env.DIRECT_URL || process.env.DATABASE_URL;
  console.log(`Base : ${safeHost(write)} (site ${siteId}, page ${FIXTURE_SLUG})`);
  const remove = process.argv.includes("--delete");
  const { PrismaPg } = await import("@prisma/adapter-pg");
  const { PrismaClient } = await import("../src/generated/prisma/client");
  const { pgConfig } = await import("../src/lib/db-tls");
  const db = new PrismaClient({ adapter: new PrismaPg(pgConfig(write)) });
  try {
    if (remove) {
      const { count } = await db.page.deleteMany({ where: { siteId, slug: FIXTURE_SLUG } });
      console.log(`OK: ${count} page ${FIXTURE_SLUG} supprimée.`);
      return;
    }
    const site = await db.site.findUnique({
      where: { id: siteId },
      select: { isTemplate: true, domains: { select: { id: true } }, owner: { select: { role: true } }, pages: { where: { slug: "/" }, select: { puckData: true } } },
    });
    if (!site) throw new Error(`Site introuvable : ${siteId}`);
    assertNotTemplate(site, siteId);
    assertNoDomain(site, siteId);
    if (site.owner && site.owner.role !== "ADMIN") throw new Error("Le site appartient à un client : choisissez un site d'admin");
    const home = (site.pages[0]?.puckData as { root?: { props?: Record<string, string> } } | undefined)?.root?.props ?? {};
    const { slug, data } = buildPage(FIXTURE_PREFIX, { slug: FIXTURE_SLUG, title: "Composition", theme: home.theme, motion: home.motion, ornaments: home.ornaments }, fixtureItems());
    validatePage(slug, data);
    const puckData = data as never;
    await db.page.upsert({
      where: { siteId_slug: { siteId, slug } },
      update: { puckData, published: true },
      create: { siteId, slug, title: "Composition", puckData, published: true },
    });
    console.log(`Après le test : npx tsx --env-file=.env scripts/slot-fixture.ts --site ${siteId} --delete`);
    console.log(`OK: ${slug} écrite. updateTag ne marche que dans une Server Action : redémarrez \`next dev\` si le site public a déjà servi cette page.`);
  } finally {
    await db.$disconnect();
  }
}

// Importing this file (the test) must not connect.
if (process.argv[1] && /slot-fixture\.ts$/.test(process.argv[1])) {
  main().catch((e) => {
    console.error(`FAIL: ${e instanceof Error ? e.message : e}`);
    process.exitCode = 1;
  });
}
