import type { Data } from "@measured/puck";
import { notFound } from "next/navigation";
import { requireSiteAccess } from "@/lib/authorization";
import { homePath } from "@/lib/auth";
import { CLIENT_CATEGORIES, puckConfig, type PuckCategory } from "@/config/puck.config";
import { EditorClient } from "./EditorClient";
import { loadEditorPage } from "./pages";
import { BLANK_PAGE, LOCKED_LAYOUT, editorSlug, newPageRoot, type EditorPermissions } from "./slug";

// Per-request, per-user data: render on demand instead of prerendering.
export const instant = false;

export default async function EditorPage({ params, searchParams }: PageProps<"/editor/[siteId]">) {
  const { siteId } = await params;
  const slug = editorSlug((await searchParams).slug);
  const { role } = (await requireSiteAccess(siteId)).session;

  const page = await loadEditorPage(siteId, slug);
  if (!page) notFound();
  const { stored, homeRoot, siteName, slugs } = page;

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
    />
  );
}
