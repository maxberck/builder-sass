// READ-ONLY audit: every stored Page and every PENDING SiteProposal page must pass the strict save gates (validateSlotTree + sameStructure + unsafeUrl).
// Run: npx tsx --env-file=.env scripts/check-stored-pages.ts   (exit 1 and the list of refusals if any page fails; writes nothing)
import { validateSlotTree } from "../src/lib/slot-tree";
import { sameStructure, unsafeUrl } from "../src/app/editor/[siteId]/slug";
import { BLOCK_TYPES } from "../src/config/slots";

// A stored `{}` (Page.puckData default, no content) is reported as its own message, not thrown.
function check(data: unknown, types: readonly string[]): string | null {
  try {
    const content = (data as { content?: unknown } | null)?.content;
    if (content === undefined) return "page vide (aucun content)";
    validateSlotTree(data, types);
    // the page's own content as before and after: the shape a save of the unchanged page would send
    if (!sameStructure(content as never, content)) return "structure invalide";
    const url = unsafeUrl(data);
    if (url !== null) return `lien refusé: ${JSON.stringify(url.slice(0, 80))}`;
    return null;
  } catch (e) {
    return e instanceof Error ? e.message : String(e);
  }
}

export function auditStored(
  pages: { siteId: string; slug: string; puckData: unknown }[],
  proposals: { siteId: string; pages: unknown }[],
  types: readonly string[],
): string[] {
  const out: string[] = [];
  for (const p of pages) {
    const err = check(p.puckData, types);
    if (err) out.push(`${p.siteId}${p.slug}: ${err}`);
  }
  for (const pr of proposals) {
    if (!pr.pages || typeof pr.pages !== "object" || Array.isArray(pr.pages)) {
      out.push(`proposal ${pr.siteId}: pages invalide`);
      continue;
    }
    for (const [slug, entry] of Object.entries(pr.pages)) {
      const err = check((entry as { data?: unknown } | null)?.data, types);
      if (err) out.push(`proposal ${pr.siteId}${slug}: ${err}`);
    }
  }
  return out;
}

async function main() {
  const { PrismaPg } = await import("@prisma/adapter-pg");
  const { PrismaClient } = await import("../src/generated/prisma/client");
  const { pgConfig } = await import("../src/lib/db-tls");
  const db = new PrismaClient({ adapter: new PrismaPg(pgConfig(process.env.DIRECT_URL || process.env.DATABASE_URL)) });
  try {
    const pages = await db.page.findMany({ select: { siteId: true, slug: true, puckData: true } });
    const proposals = await db.siteProposal.findMany({ where: { status: "PENDING" }, select: { siteId: true, pages: true } });
    const errors = auditStored(pages, proposals, BLOCK_TYPES);
    if (errors.length) {
      console.error(`FAIL: ${errors.length} refused\n${errors.join("\n")}`);
      process.exitCode = 1;
    } else {
      const m = proposals.reduce((n, p) => n + Object.keys((p.pages as object) ?? {}).length, 0);
      console.log(`OK: ${pages.length} pages, ${m} proposal pages`);
    }
  } finally {
    await db.$disconnect();
  }
}

// Importing this file (the test) must not connect.
if (process.argv[1] && /check-stored-pages\.ts$/.test(process.argv[1])) void main();
