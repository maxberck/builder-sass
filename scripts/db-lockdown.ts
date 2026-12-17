// PostgREST lockdown for every table of the public schema (architecture.md): no grant to anon/authenticated, RLS on, no policy.
// Prisma is unaffected (postgres owns the tables and has BYPASSRLS). Replay after every `prisma db push`.
// Run: npx tsx --env-file=.env scripts/db-lockdown.ts          (apply)
//      npx tsx --env-file=.env scripts/db-lockdown.ts --check  (exit 1 on any table with RLS off or an anon/authenticated grant)
import { PrismaPg } from "@prisma/adapter-pg";
import { pgConfig } from "../src/lib/db-tls";
import { Prisma, PrismaClient } from "../src/generated/prisma/client";

const db = new PrismaClient({ adapter: new PrismaPg(pgConfig(process.env.DIRECT_URL || process.env.DATABASE_URL)) });
const IDENT = /^[A-Za-z_][A-Za-z0-9_]*$/;

async function main() {
  const tables = await db.$queryRaw<{ name: string; rls: boolean }[]>`
    SELECT c.relname AS name, c.relrowsecurity AS rls FROM pg_class c JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE n.nspname = 'public' AND c.relkind = 'r' ORDER BY c.relname`;
  const roles = (await db.$queryRaw<{ rolname: string }[]>`SELECT rolname FROM pg_roles WHERE rolname IN ('anon', 'authenticated')`).map((r) => r.rolname);

  if (!process.argv.includes("--check")) {
    for (const { name } of tables) {
      if (!IDENT.test(name)) throw new Error(`Unexpected table name: ${name}`);
      const t = Prisma.raw(`public."${name}"`); // name read from pg_class and checked above, never user input
      for (const role of roles) await db.$executeRaw`REVOKE ALL ON ${t} FROM ${Prisma.raw(role)}`;
      await db.$executeRaw`ALTER TABLE ${t} ENABLE ROW LEVEL SECURITY`;
    }
  }

  const rlsOff = (await db.$queryRaw<{ name: string }[]>`
    SELECT c.relname AS name FROM pg_class c JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE n.nspname = 'public' AND c.relkind = 'r' AND NOT c.relrowsecurity`).map((r) => r.name);
  const grants = await db.$queryRaw<{ grantee: string; table_name: string; privilege_type: string }[]>`
    SELECT grantee, table_name, privilege_type FROM information_schema.role_table_grants
    WHERE table_schema = 'public' AND grantee IN ('anon', 'authenticated')`;

  if (rlsOff.length || grants.length) {
    console.error(`FAIL: RLS off on [${rlsOff.join(", ")}]; grants: ${grants.map((g) => `${g.grantee}:${g.privilege_type}:${g.table_name}`).join(", ") || "none"}`);
    process.exitCode = 1;
  } else {
    console.log(`OK: ${tables.length} tables, RLS on, 0 grants anon/authenticated${roles.length ? "" : " (roles anon/authenticated absent)"}`);
  }
}

main().finally(() => db.$disconnect());
