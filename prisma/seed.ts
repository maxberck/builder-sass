import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";
import { hashPassword } from "../src/lib/auth";

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }),
});

const DEMO_SITE_ID = "demo-site"; // fixed id makes the seed idempotent

async function main() {
  const site = await prisma.site.upsert({
    where: { id: DEMO_SITE_ID },
    update: {},
    create: { id: DEMO_SITE_ID, name: "Demo Agency Site" },
  });
  await prisma.page.upsert({
    where: { siteId_slug: { siteId: site.id, slug: "/" } },
    update: {},
    create: {
      siteId: site.id,
      slug: "/",
      title: "Home",
      puckData: { content: [], root: { props: {} } },
      published: true,
    },
  });
  // Bootstrap admin. `update: {}` so re-seeding never resets a password that was already changed.
  const admin = await prisma.user.upsert({
    where: { email: "maxence@ipn.be" },
    update: {},
    create: { email: "maxence@ipn.be", passwordHash: hashPassword("password"), role: "ADMIN", mustChangePassword: true },
  });
  // Backfill: sites created before ownership existed go to the admin so they stay reachable.
  await prisma.site.updateMany({ where: { ownerId: null }, data: { ownerId: admin.id } });
  console.log(`siteId: ${site.id}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
