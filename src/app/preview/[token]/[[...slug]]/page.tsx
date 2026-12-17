import type { Data } from "@measured/puck";
import { Render } from "@measured/puck/rsc";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cache } from "react";
import { connection } from "next/server";
import { puckConfig, type PuckData } from "@/config/puck.config";
import { previewContent } from "@/lib/demo";
import { findPreviewPage } from "@/lib/site-admin";
import { safeUrls } from "@/app/editor/[siteId]/slug";

// Shareable read-only preview (/admin/sites "Partager"): any site, any page, by an unguessable token.
// Unlike /demo this renders DB content on the app domain. Same exposure as the editor canvas (admins already render
// client JSON there); React escapes text and drops javascript: URLs (editing.test.ts hostile payloads). No editor code is loaded.
export const instant = false;

type Props = { params: Promise<{ token: string; slug?: string[] }> };

const find = cache(findPreviewPage); // metadata + page share one query per request

async function load(params: Props["params"]) {
  await connection(); // never cached: a revoked or expired token must 404 on the next request
  const { token, slug } = await params;
  return find(token, "/" + (slug ?? []).join("/"));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const found = await load(params);
  if (!found) return { robots: { index: false, follow: false } };
  const root = (found.page.puckData as Partial<Data>).root?.props as { title?: string; description?: string } | undefined;
  return {
    title: { absolute: `${root?.title || found.page.title} (aperçu)` },
    description: root?.description,
    robots: { index: false, follow: false },
    referrer: "no-referrer", // the token is in the URL
  };
}

export default async function PreviewPage({ params }: Props) {
  const found = await load(params);
  if (!found) notFound();
  const { token } = await params;
  const data = safeUrls(found.page.puckData as unknown as PuckData);
  return <Render config={puckConfig} data={{ ...data, content: previewContent(data.content ?? [], `/preview/${token}`) }} />;
}
