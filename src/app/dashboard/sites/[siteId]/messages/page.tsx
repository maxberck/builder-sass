import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { requireSiteAccess } from "@/lib/authorization";
import { listContactMessages } from "@/lib/contact-messages";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = { title: "Messages reçus" };

// Per-request, per-user data: render on demand instead of prerendering.
export const instant = false;

const link = "underline underline-offset-4 hover:no-underline focus-visible:outline-2 focus-visible:outline-offset-2";
const dateFmt = new Intl.DateTimeFormat("fr-BE", { dateStyle: "medium", timeStyle: "short", timeZone: "Europe/Brussels" });

// Everything below renders as JSX text (auto-escaped): submitted HTML shows as plain text.
export default async function MessagesPage({ params }: PageProps<"/dashboard/sites/[siteId]/messages">) {
  const { siteId } = await params;
  await requireSiteAccess(siteId);
  const [site, messages] = await Promise.all([
    prisma.site.findUnique({ where: { id: siteId }, select: { name: true } }),
    listContactMessages(siteId),
  ]);
  if (!site) notFound();

  return (
    <main className="mx-auto w-full max-w-3xl space-y-8 p-6">
      <header className="space-y-1">
        <Link href="/dashboard" className={`text-sm ${link}`}>← Tableau de bord</Link>
        <h1 className="text-2xl font-semibold">Messages — {site.name}</h1>
        <p className="text-sm text-muted-foreground">Messages envoyés depuis le formulaire de contact de votre site.</p>
      </header>

      <ul className="divide-y divide-border border border-border">
        {messages.length === 0 && <li className="p-4 text-sm text-muted-foreground">Aucun message reçu pour le moment.</li>}
        {messages.map((m) => (
          <li key={m.id} className="space-y-2 p-4">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <p className="font-medium">{m.senderName}</p>
              <time dateTime={m.createdAt.toISOString()} className="text-xs text-muted-foreground">{dateFmt.format(m.createdAt)}</time>
            </div>
            <p className="flex flex-wrap gap-x-4 text-sm">
              <a href={`mailto:${encodeURIComponent(m.senderEmail)}`} className={link}>{m.senderEmail}</a>
              {m.phone && <span>{m.phone}</span>}
              <span className="font-mono text-xs text-muted-foreground">Page : {m.sourcePath}</span>
            </p>
            <p className="whitespace-pre-wrap break-words text-sm">{m.message}</p>
          </li>
        ))}
      </ul>
    </main>
  );
}
