import "server-only"; // build fails if a client component imports this module (boundaries.test.ts)
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/generated/prisma/client";
import { pgConfig } from "@/lib/db-tls";

// Reuse one client across dev hot-reloads so we don't exhaust the Supabase pooler.
const g = globalThis as unknown as { prisma?: PrismaClient };

export const prisma =
  g.prisma ?? new PrismaClient({ adapter: new PrismaPg(pgConfig(process.env.DATABASE_URL)) });

if (process.env.NODE_ENV !== "production") g.prisma = prisma;
