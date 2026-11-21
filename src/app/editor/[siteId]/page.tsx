import type { Data } from "@measured/puck";
import { notFound } from "next/navigation";
import { requireSiteAccess } from "@/lib/authorization";
import { prisma } from "@/lib/prisma";
import { CLIENT_CATEGORIES, puckConfig, type PuckCategory } from "@/config/puck.config";
import { EditorClient, type EditorPermissions } from "./EditorClient";
import { editorSlug, newPageRoot } from "./slug";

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
    // Clients can't insert Navbar/Footer, so a blank page starts with them pre-placed.
    content: stored?.content?.length
      ? stored.content
      : [
          { type: "Navbar", props: { id: "Navbar-initial", ...puckConfig.components.Navbar.defaultProps } },
          { type: "Footer", props: { id: "Footer-initial", ...puckConfig.components.Footer.defaultProps } },
        ],
  };

  // shortcut: every role gets full capabilities; restrict per plan once plans exist on the Site model.
  const permissions: EditorPermissions = { canInsert: true, canDelete: true, canReorder: true };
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
