import "dotenv/config"; // first: src/lib/prisma reads DATABASE_URL when it loads; no-op when the platform provides the env
import { resetMfa } from "../src/lib/mfa";
import { prisma } from "../src/lib/prisma";

// Run: npm run mfa:reset -- <email>
async function main() {
  const email = process.argv[2]?.trim().toLowerCase();
  const ok = email ? await resetMfa(email) : false;
  console.log(ok ? `MFA réinitialisé pour ${email}` : "Aucun compte");
  if (!ok) process.exitCode = 1;
}
main()
  .catch((e) => {
    console.error(e instanceof Error ? e.message : e);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
