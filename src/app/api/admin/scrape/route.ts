import { NextResponse } from "next/server";
import { getCurrentSession } from "@/lib/authorization";
import { prisma } from "@/lib/prisma";
import { auditSite, mapLimit, normalizeUrl, overpassSearch, type Business } from "@/lib/scraper";

export const maxDuration = 300; // audits of 50 sites can take a while

const hostnameOf = (u: string) => {
  const origin = normalizeUrl(u);
  return origin ? new URL(origin).hostname.replace(/^www\./, "") : u.trim();
};

type Body = { mode: "niche"; niche: string; city: string } | { mode: "urls"; urls: string[] };

export async function POST(req: Request) {
  // The proxy matcher skips /api, so this route checks the session itself.
  const session = await getCurrentSession();
  if (session?.role !== "ADMIN" || session.mcp) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = (await req.json().catch(() => null)) as Body | null;

  let businesses: (Business & { category: string | null })[];
  try {
    if (body?.mode === "niche" && body.niche?.trim() && body.city?.trim()) {
      businesses = (await overpassSearch(body.niche, body.city)).map((b) => ({ ...b, category: body.niche.trim() }));
    } else if (body?.mode === "urls" && Array.isArray(body.urls)) {
      businesses = body.urls.slice(0, 100).map((u) => ({
        companyName: hostnameOf(String(u)),
        websiteUrl: String(u).trim(),
        phone: null,
        email: null,
        city: "",
        category: null,
      }));
    } else {
      return NextResponse.json({ error: "Expected {mode:'niche', niche, city} or {mode:'urls', urls[]}" }, { status: 400 });
    }
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 502 });
  }

  const leads = await mapLimit(businesses, 5, async (b) => {
    const origin = b.websiteUrl ? normalizeUrl(b.websiteUrl) : null;
    const audit = origin ? await auditSite(origin) : null;
    const data = {
      companyName: b.companyName,
      category: b.category,
      city: b.city || null,
      websiteUrl: origin,
      email: b.email ?? audit?.emails[0] ?? null,
      phone: b.phone ?? audit?.phones[0] ?? null,
      hasHttps: audit?.hasHttps ?? false,
      isMobileFriendly: audit?.isMobileFriendly ?? false,
      techScore: audit?.techScore ?? 0,
      auditNotes: !b.websiteUrl ? "No website (prime prospect)" : !origin ? "Invalid URL" : audit!.auditNotes,
    };
    // Dedupe by websiteUrl when present, else by companyName+city. `status` is never overwritten.
    if (origin) return prisma.lead.upsert({ where: { websiteUrl: origin }, update: data, create: data });
    const existing = await prisma.lead.findFirst({ where: { companyName: data.companyName, city: data.city } });
    return existing
      ? prisma.lead.update({ where: { id: existing.id }, data })
      : prisma.lead.create({ data });
  });

  return NextResponse.json({ count: leads.length, leads });
}
