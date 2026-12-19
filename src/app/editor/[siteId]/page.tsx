import type { Data } from "@measured/puck";
import { notFound } from "next/navigation";
import { requireSiteAccess } from "@/lib/authorization";
import { homePath } from "@/lib/auth";
import { featuredDemos, orderHref, trialModels } from "@/lib/demo";
import { displayName } from "@/lib/people";
import { prisma } from "@/lib/prisma";
import { loadProposal, proposalMode } from "@/lib/proposals";
import { CLIENT_CATEGORIES, puckConfig, type PuckCategory } from "@/config/puck.config";
import { EditorClient } from "./EditorClient";
import { allowedStyles } from "@/lib/style-access";
import { loadEditorPage } from "./pages";
import { BLANK_PAGE, LOCKED_LAYOUT, editorSlug, newPageRoot, safeUrls, type EditorPermissions } from "./slug";

// Per-request, per-user data: render on demand instead of prerendering.
export const instant = false;

export default async function EditorPage({ params, searchParams }: PageProps<"/editor/[siteId]">) {
  const { siteId } = await params;
  const slug = editorSlug((await searchParams).slug);
  const { session: { role, uid }, site } = await requireSiteAccess(siteId);

  const page = await loadEditorPage(siteId, slug);
  if (!page) notFound();
  const { homeRoot, siteName, slugs } = page;

  // Admin on a client-owned site: edits go to the proposal, so the page opens on its proposed version when there is one.
  const [asProposal, proposal] = await Promise.all([proposalMode(siteId, role), loadProposal(siteId)]);
  const pending = proposal?.status === "PENDING" ? proposal : null;
  const proposed = asProposal ? (pending?.pages[slug]?.data as Partial<Data> | undefined) : undefined;
  const stored = safeUrls(proposed ?? page.stored);
  // Guide d'accueil: a client on their trial only (null = never started, shown from its first step).
  const guide = role === "CLIENT" && site.isTrial
    ? await Promise.all([
      prisma.user.findUnique({ where: { id: uid }, select: { guideStep: true } }),
      prisma.site.findUnique({ where: { id: siteId }, select: { sourceSiteId: true } }),
    ]).then(([u, s]) => ({ step: u?.guideStep ?? 0, order: orderHref(featuredDemos.find((r) => r.id === s?.sourceSiteId)) }))
    : null;
  const owner = asProposal
    ? (await prisma.site.findUnique({ where: { id: siteId }, select: { owner: { select: { firstName: true, lastName: true, email: true } } } }))?.owner
    : null;

  const initialData: Data = {
    root: stored?.root ?? { props: newPageRoot(slug, homeRoot) },
    // Nobody can insert, so a blank page starts with Navbar/Footer pre-placed (savePageAction checks the same list).
    content: stored?.content?.length
      ? stored.content
      : BLANK_PAGE.map((b) => ({ type: b.type, props: { ...puckConfig.components[b.type as "Navbar" | "Footer"].defaultProps, id: b.props.id } })),
  };

  // Section order is locked for every role (content-only editing); savePageAction enforces it server-side too.
  const permissions: EditorPermissions = LOCKED_LAYOUT;
  const allowedCategories: PuckCategory[] = role === "ADMIN"
    ? (Object.keys(puckConfig.categories ?? {}) as PuckCategory[])
    : CLIENT_CATEGORIES;

  return (
    <EditorClient
      key={slug}
      siteId={siteId}
      siteName={siteName}
      slug={slug}
      slugs={slugs}
      back={{ href: homePath(role), label: role === "ADMIN" ? "catalogue" : "mes sites" }}
      initialData={initialData}
      permissions={permissions}
      allowedCategories={allowedCategories}
      proposal={owner ? { clientName: displayName(owner), stale: !!pending?.stale.includes(slug), pending: !!pending } : null}
      trial={site.isTrial}
      trialModels={site.isTrial ? trialModels : []}
      clientNotice={role === "CLIENT" && !!pending}
      restorable={!asProposal && page.restorable}
      allowedStyles={role === "ADMIN" ? null : [...(await allowedStyles(siteId, uid))]}
      guideStep={guide?.step ?? null}
      orderHref={guide?.order}
    />
  );
}
