import { NextResponse } from "next/server";
import { getCurrentSession } from "@/lib/authorization";
import { prisma } from "@/lib/prisma";
import { auditSite, mapLimit, MAX_RESULTS, normalizeUrl, notYetSaved, overpassSearch, type Business } from "@/lib/scraper";

export const maxDuration = 300; // up to 200 audits, 8 at a time; each lead is saved as soon as it is audited

const hostnameOf = (u: string) => {
  const origin = normalizeUrl(u);
  return origin ? new URL(origin).hostname.replace(/^www\./, "") : u.trim();
};

type Body = { mode: "niche"; niche: string; city: string; country?: string; limit?: number; skipKnown?: boolean } | { mode: "urls"; urls: string[] };

/** Saved leads that may match what Overpass found (by OSM link, site origin or name). */
function knownLeads(found: Business[]) {
  const origins = found.flatMap((b) => (b.websiteUrl ? [normalizeUrl(b.websiteUrl)] : [])).filter((o): o is string => !!o);
  return prisma.lead.findMany({
    where: { OR: [{ osmUrl: { in: found.flatMap((b) => (b.osmUrl ? [b.osmUrl] : [])) } }, { websiteUrl: { in: origins } }, { companyName: { in: found.map((b) => b.companyName) } }] },
    select: { osmUrl: true, websiteUrl: true, companyName: true, city: true },
  });
}

export async function POST(req: Request) {
  // The proxy matcher skips /api, so this route checks the session itself.
  const session = await getCurrentSession();
  if (session?.role !== "ADMIN" || session.mcp) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = (await req.json().catch(() => null)) as Body | null;

  let businesses: (Business & { category: string | null })[];
  let skipped = 0;
  let total = 0;
  try {
    if (body?.mode === "niche" && body.niche?.trim() && body.city?.trim()) {
      const limit = Math.min(Math.max(1, Number(body.limit) || 50), MAX_RESULTS);
      const country = /^[a-z]{2}$/i.test(String(body.country ?? "")) ? String(body.country) : "BE";
      // Overpass has no offset and always returns the same first N: list everything, drop what is saved, audit the next `limit`.
      const found = await overpassSearch(body.niche, body.city, country, body.skipKnown === false ? limit : 5000);
      const fresh = body.skipKnown === false ? found : notYetSaved(found, await knownLeads(found));
      skipped = found.length - fresh.length;
      total = fresh.length;
      businesses = fresh.slice(0, limit).map((b) => ({ ...b, category: body.niche.trim() }));
    } else if (body?.mode === "urls" && Array.isArray(body.urls)) {
      businesses = body.urls.slice(0, 100).map((u) => ({
        companyName: hostnameOf(String(u)),
        websiteUrl: String(u).trim(),
        phone: null,
        email: null,
        city: "",
        category: null,
      }));
      total = businesses.length;
    } else {
      return NextResponse.json({ error: "Expected {mode:'niche', niche, city} or {mode:'urls', urls[]}" }, { status: 400 });
    }
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 502 });
  }

  const leads = await mapLimit(businesses, 8, async (b) => {
    const origin = b.websiteUrl ? normalizeUrl(b.websiteUrl) : null;
    const audit = origin ? await auditSite(origin) : null;
    const data = {
      companyName: b.companyName,
      category: b.category,
      city: b.city || null,
      // Only overwrite with what this run found: a later URL-list audit must not erase the OSM address.
      ...(b.address !== undefined && { address: b.address, cuisine: b.cuisine, osmUrl: b.osmUrl }),
      websiteUrl: origin,
      email: b.email ?? audit?.emails[0] ?? null,
      phone: b.phone ?? audit?.phones[0] ?? null,
      hasHttps: audit?.hasHttps ?? false,
      isMobileFriendly: audit?.isMobileFriendly ?? false,
      techScore: audit?.techScore ?? 0,
      auditNotes: !b.websiteUrl ? "No website (prime prospect)" : !origin ? "Invalid URL" : audit!.auditNotes,
      auditedAt: new Date(),
    };
    // Dedupe by websiteUrl when present, else by companyName+city. `status` is never overwritten.
    if (origin) return prisma.lead.upsert({ where: { websiteUrl: origin }, update: data, create: data });
    const existing = await prisma.lead.findFirst({ where: { companyName: data.companyName, city: data.city } });
    return existing
      ? prisma.lead.update({ where: { id: existing.id }, data })
      : prisma.lead.create({ data });
  });

  return NextResponse.json({ count: leads.length, skipped, remaining: Math.max(0, total - leads.length), leads });
}
