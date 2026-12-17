import { NextResponse } from "next/server";
import { getCurrentSession } from "@/lib/authorization";
import { prisma } from "@/lib/prisma";

// Download of every saved lead as JSON (the proxy matcher skips /api, so this route checks the session itself).
export async function GET() {
  const session = await getCurrentSession();
  if (session?.role !== "ADMIN" || session.mcp) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const leads = await prisma.lead.findMany({ orderBy: [{ city: "asc" }, { techScore: "asc" }] });
  const day = new Date().toISOString().slice(0, 10);
  return new NextResponse(JSON.stringify({ exportedAt: new Date().toISOString(), count: leads.length, leads }, null, 2), {
    headers: { "Content-Type": "application/json; charset=utf-8", "Content-Disposition": `attachment; filename="prospects-${day}.json"` },
  });
}
