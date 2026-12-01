import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AppShell } from "@/components/app/AppShell";
import { textLink } from "@/components/landing/ui";
import { card, cardTitle, microPill } from "@/components/ui/pills";
import { requireSiteAccess } from "@/lib/authorization";
import { listContactMessages } from "@/lib/contact-messages";
import { prisma } from "@/lib/prisma";
import { cn } from "@/lib/utils";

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
        <p className={cn(card, "p-6 leading-relaxed sm:p-8")}>
          Aucun message pour le moment. <span className="text-muted-foreground">Les envois du formulaire de contact s’afficheront ici.</span>
        </p>
      ) : (
        <ul className="space-y-4">
          {messages.map((m) => (
            <li key={m.id} className={cn(card, "grid gap-4 p-5 sm:p-7 md:grid-cols-[1fr_2fr] md:gap-12")}>
              <div className="min-w-0 space-y-1 text-sm">
                <h2 className={cardTitle}>{m.senderName}</h2>
                <p><a href={`mailto:${encodeURIComponent(m.senderEmail)}`} className={`${textLink} break-all`}>{m.senderEmail}</a></p>
                {m.phone && <p>{m.phone}</p>}
                <p className="flex flex-wrap gap-1.5 pt-2">
                  <time dateTime={m.createdAt.toISOString()} className={microPill}>{dateFmt.format(m.createdAt)}</time>
                  <span className={cn(microPill, "break-all")}>Page {m.sourcePath}</span>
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
