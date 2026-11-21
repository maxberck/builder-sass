import type { Data } from "@measured/puck";
import { notFound } from "next/navigation";
import { requireSiteAccess } from "@/lib/authorization";
import { prisma } from "@/lib/prisma";
import { CLIENT_CATEGORIES, puckConfig, type PuckCategory } from "@/config/puck.config";
import { EditorClient, type EditorPermissions } from "./EditorClient";

// Per-request, per-user data: render on demand instead of prerendering.
export const instant = false;

export default async function EditorPage({ params }: PageProps<"/editor/[siteId]">) {
  const { siteId } = await params;
  const isAdmin = (await requireSiteAccess(siteId)).session.role === "ADMIN";

  const site = await prisma.site.findUnique({
    where: { id: siteId },
    include: { pages: { where: { slug: "/" } } },
  });
  if (!site) notFound();

  const stored = site.pages[0]?.puckData as Partial<Data> | undefined;
  const initialData: Data = {
    root: stored?.root ?? { props: { title: "Home" } },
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
      siteId={site.id}
      slug="/"
      initialData={initialData}
      permissions={permissions}
      allowedCategories={allowedCategories}
    />
  );
}
