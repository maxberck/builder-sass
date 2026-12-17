// Seeds the 65 restaurant demo sites (prisma/restaurants/*). Idempotent: fixed site ids, upserts everywhere.
// Run after prisma/seed.ts (needs the admin user): npm run seed:restaurants
// Re-running OVERWRITES these demo pages, so edits made to them in the editor are lost (demo content by design).
import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { pgConfig } from "../src/lib/db-tls";
import { PrismaClient, type Prisma } from "../src/generated/prisma/client";
import { RESTAURANTS } from "./restaurants";
import { DEMO_TAGS } from "./restaurants/tags";
import { bootstrapAdminEmail, seedRefusal } from "./seed-guard";

const refusal = seedRefusal(process.env, process.argv);
if (refusal) {
  console.error(refusal);
  process.exit(1);
}

const prisma = new PrismaClient({
  adapter: new PrismaPg(pgConfig(process.env.DATABASE_URL)),
});

async function main() {
  const email = bootstrapAdminEmail(process.env);
  const admin = await prisma.user.findUnique({ where: { email, role: "ADMIN" }, select: { id: true } });
  if (!admin) throw new Error("No admin matches BOOTSTRAP_ADMIN_EMAIL: check it in .env, or run `npx prisma db seed` (prisma/seed.ts) first.");

  for (const r of RESTAURANTS) {
    await prisma.$transaction(async (tx) => {
      await tx.site.upsert({
        where: { id: r.id },
        update: { name: r.name, isTemplate: true },
        create: { id: r.id, name: r.name, ownerId: admin.id, isTemplate: true, tags: DEMO_TAGS[r.id] },
      });
      // Tags only fill an empty list: admin re-tagging in /admin/sites survives re-seeding.
      await tx.site.updateMany({ where: { id: r.id, tags: { isEmpty: true } }, data: { tags: DEMO_TAGS[r.id] } });
      const domain = await tx.customDomain.findUnique({ where: { domain: r.domain }, select: { siteId: true } });
      if (domain && domain.siteId !== r.id) throw new Error(`${r.domain} already belongs to site ${domain.siteId}`);
      // Seeded demo domains are ours: verified without DNS (an unverified domain serves nothing).
      await tx.customDomain.upsert({ where: { domain: r.domain }, update: { verified: true }, create: { domain: r.domain, siteId: r.id, verified: true } });

      for (const p of r.pages) {
        const puckData = { root: { props: { title: p.title, description: p.description, theme: r.theme, motion: r.motion, ornaments: "none" } }, content: p.content } as unknown as Prisma.InputJsonValue;
        await tx.page.upsert({
          where: { siteId_slug: { siteId: r.id, slug: p.slug } },
          update: { title: p.title, puckData, published: true },
          create: { siteId: r.id, slug: p.slug, title: p.title, puckData, published: true },
        });
      }
    });
    console.log(`${r.name.padEnd(20)} http://${r.domain}:3100  (${r.pages.length} pages)`);
  }
  console.log("Restart `next dev` if it was running: published pages are cached until the editor publishes them.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
