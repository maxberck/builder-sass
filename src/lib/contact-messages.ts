import "server-only"; // build fails if a client component imports this module (boundaries.test.ts)
import { isBot, parseContact, type ContactInput } from "@/lib/contact";
import { cleanHost, isValidHost } from "@/lib/hosts";
import { prisma } from "@/lib/prisma";
import { allow, contactChecks, notifyChecks } from "@/lib/rate-limit";

export type ContactError = "invalid" | "no-site" | "rate" | "server";
export type ContactResult = { ok: true } | { ok: false; error: ContactError };

const fail = (status: number, error: ContactError) => ({ status, body: { ok: false, error } as ContactResult });

/** Sends the owner's notification e-mail. None yet: the route passes nothing, tests pass a spy. */
export type Notify = (siteId: string, input: ContactInput) => Promise<void>;

/** POST /api/contact core. The site is resolved from the request host only; error codes never carry internals. */
export async function submitContact(body: unknown, host: string | null, ip: string | null, notify?: Notify): Promise<{ status: number; body: ContactResult }> {
  try {
    if (isBot(body)) return { status: 200, body: { ok: true } };
    const domain = cleanHost(host);
    // Like site pages, only a valid host and a verified domain (DNS TXT, routing-and-domains.md) reaches its site.
    const site = domain && isValidHost(domain) ? await prisma.customDomain.findFirst({ where: { domain, verified: true }, select: { siteId: true } }) : null;
    if (!site) return fail(404, "no-site");
    const input = parseContact(body);
    if (!input) return fail(400, "invalid");
    if (!(await allow(contactChecks(site.siteId, input.senderEmail, ip)))) return fail(429, "rate");
    await prisma.contactMessage.create({ data: { ...input, siteId: site.siteId } });
    // Stored first: over the daily cap nothing is sent, and a failing cap check or sender never fails the submission (a retry would duplicate it).
    if (notify)
      await allow(notifyChecks(site.siteId))
        .then((ok) => (ok ? notify(site.siteId, input) : undefined))
        .catch((e) => console.error("contact notification failed", e));
    return { status: 200, body: { ok: true } };
  } catch (e) {
    console.error("contact submission failed", e);
    return fail(500, "server");
  }
}

/** Inbox for one site. Callers must have passed requireSiteAccess(siteId). */
// shortcut: latest 200 only, no pagination; add cursor paging if an inbox outgrows it.
export const listContactMessages = (siteId: string) =>
  prisma.contactMessage.findMany({ where: { siteId }, orderBy: { createdAt: "desc" }, take: 200 });
