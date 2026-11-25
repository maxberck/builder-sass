import "dotenv/config";
import { defineConfig, env } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: { seed: "tsx --conditions=react-server prisma/seed.ts" },
  // CLI (db push / migrate) needs the direct connection; Supabase's pooler can't run DDL.
  datasource: { url: env("DIRECT_URL") },
});
