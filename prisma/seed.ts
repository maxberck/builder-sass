import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { pgConfig } from "../src/lib/db-tls";
import { PrismaClient } from "../src/generated/prisma/client";
import { hashPassword } from "../src/lib/auth";
import { bootstrapAdminEmail, bootstrapAdminPassword } from "./seed-guard";

const prisma = new PrismaClient({
  adapter: new PrismaPg(pgConfig(process.env.DATABASE_URL)),
});

const DEMO_SITE_ID = "demo-site"; // fixed id makes the seed idempotent

async function main() {
  // Read first: a missing variable stops the seed before anything is written.
  const email = bootstrapAdminEmail(process.env);
  const password = bootstrapAdminPassword(process.env);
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
    where: { email },
    update: {},
    create: { email, passwordHash: await hashPassword(password), role: "ADMIN", mustChangePassword: true },
  });
  if (admin.role !== "ADMIN") throw new Error("BOOTSTRAP_ADMIN_EMAIL belongs to a client account: use an admin address, or ownerless sites would go to that client.");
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
