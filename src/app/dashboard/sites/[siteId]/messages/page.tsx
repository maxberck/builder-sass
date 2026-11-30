import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AppShell } from "@/components/app/AppShell";
import { textLink } from "@/components/landing/ui";
import { requireSiteAccess } from "@/lib/authorization";
import { listContactMessages } from "@/lib/contact-messages";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = { title: "Messages reçus" };

// Per-request, per-user data: render on demand instead of prerendering.
export const instant = false;

const dateFmt = new Intl.DateTimeFormat("fr-BE", { dateStyle: "medium", timeStyle: "short", timeZone: "Europe/Brussels" });

// Everything below renders as JSX text (auto-escaped): submitted HTML shows as plain text.
export default async function MessagesPage({ params }: PageProps<"/dashboard/sites/[siteId]/messages">) {
  const { siteId } = await params;
  const { session } = await requireSiteAccess(siteId);
  const [site, messages] = await Promise.all([
    prisma.site.findUnique({ where: { id: siteId }, select: { name: true } }),
    listContactMessages(siteId),
  ]);
  if (!site) notFound();

  return (
    <AppShell
      role={session.role}
      current={`/dashboard/sites/${siteId}/messages`}
      heading="Messages"
      tail={site.name}
      intro="Messages envoyés depuis le formulaire de contact du site, du plus récent au plus ancien."
      site={{ id: siteId, name: site.name }}
    >
      {messages.length === 0 ? (
        <p className="border border-foreground p-6 leading-relaxed">
          Aucun message pour le moment. <span className="text-muted-foreground">Les envois du formulaire de contact s’afficheront ici.</span>
        </p>
      ) : (
        <ul className="border-t border-foreground">
          {messages.map((m) => (
            <li key={m.id} className="grid gap-4 border-b border-foreground py-6 md:grid-cols-[1fr_2fr] md:gap-16">
              <div className="min-w-0 space-y-1 text-sm">
                <h2 className="text-lg font-bold break-words">{m.senderName}</h2>
                <p><a href={`mailto:${encodeURIComponent(m.senderEmail)}`} className={`${textLink} break-all`}>{m.senderEmail}</a></p>
                {m.phone && <p>{m.phone}</p>}
                <p className="font-mono text-xs leading-relaxed break-all text-muted-foreground">
                  <time dateTime={m.createdAt.toISOString()}>{dateFmt.format(m.createdAt)}</time> · page {m.sourcePath}
                </p>
              </div>
              <p className="max-w-prose min-w-0 leading-relaxed break-words whitespace-pre-wrap">{m.message}</p>
            </li>
          ))}
        </ul>
      )}
    </AppShell>
  );
}
