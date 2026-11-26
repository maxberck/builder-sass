import type { Data } from "@measured/puck";
import { notFound } from "next/navigation";
import { requireSiteAccess } from "@/lib/authorization";
import { prisma } from "@/lib/prisma";
import { CLIENT_CATEGORIES, puckConfig, type PuckCategory } from "@/config/puck.config";
import { EditorClient } from "./EditorClient";
import { BLANK_PAGE, LOCKED_LAYOUT, editorSlug, newPageRoot, type EditorPermissions } from "./slug";

// Per-request, per-user data: render on demand instead of prerendering.
export const instant = false;

export default async function EditorPage({ params, searchParams }: PageProps<"/editor/[siteId]">) {
  const { siteId } = await params;
  const slug = editorSlug((await searchParams).slug);
  const isAdmin = (await requireSiteAccess(siteId)).session.role === "ADMIN";

  const site = await prisma.site.findUnique({
    where: { id: siteId },
    include: { pages: { where: { slug: { in: [slug, "/"] } } } },
  });
  if (!site) notFound();

  const pageData = (s: string) => site.pages.find((p) => p.slug === s)?.puckData as Partial<Data> | undefined;
  const stored = pageData(slug);
  const initialData: Data = {
    root: stored?.root ?? { props: newPageRoot(slug, pageData("/")?.root?.props) },
    // Nobody can insert, so a blank page starts with Navbar/Footer pre-placed (savePageAction checks the same list).
    content: stored?.content?.length
      ? stored.content
      : BLANK_PAGE.map((b) => ({ type: b.type, props: { ...puckConfig.components[b.type as "Navbar" | "Footer"].defaultProps, id: b.props.id } })),
  };

  // Section order is locked for every role (content-only editing); savePageAction enforces it server-side too.
  const permissions: EditorPermissions = LOCKED_LAYOUT;
  const allowedCategories: PuckCategory[] = isAdmin
    ? (Object.keys(puckConfig.categories ?? {}) as PuckCategory[])
    : CLIENT_CATEGORIES;

  return (
    <EditorClient
      key={slug}
      siteId={site.id}
      slug={slug}
      initialData={initialData}
      permissions={permissions}
      allowedCategories={allowedCategories}
    />
  );
}
