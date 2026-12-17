import type { Data } from "@measured/puck";
import { Render } from "@measured/puck/rsc";
import type { Metadata } from "next";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { cacheLife, cacheTag } from "next/cache";
import { prisma } from "@/lib/prisma";
import { puckConfig, type PuckData } from "@/config/puck.config";
import { sitePageTag } from "@/lib/cache-tags";
import { cleanHost } from "@/lib/hosts";
import { safeUrls } from "@/app/editor/[siteId]/slug";

type Props = PageProps<"/_sites/[domain]/[[...slug]]">;

// Host-routed params are request data; the DB read below is still cached per domain+slug.
export const instant = false;

// Cached until savePageAction calls updateTag(sitePageTag(...)) on publish.
async function getPage(domain: string, slug: string) {
  "use cache";
  domain = decodeURIComponent(domain).toLowerCase();
  cacheLife("max");
  cacheTag(sitePageTag(domain, slug));
  return prisma.page.findFirst({ where: { slug, published: true, site: { domains: { some: { domain, verified: true } } } } });
}

async function resolve(params: Props["params"]) {
  const { domain, slug } = await params;
  // Only serve through the client's own host. Paths with a dot (all of /%5Fsites/x.com/...) skip the proxy matcher,
  // so without this the app domain (where the admin cookie lives) would render client-controlled pages.
  if (cleanHost((await headers()).get("host")) !== decodeURIComponent(domain).toLowerCase()) return null;
  return getPage(domain, "/" + (slug ?? []).join("/"));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const page = await resolve(params);
  if (!page) return {};
  const root = (page.puckData as Partial<Data>).root?.props as { title?: string; description?: string } | undefined;
  // absolute: client sites must not inherit the SaaS "%s · Socle" title template from the root layout.
  return { title: { absolute: root?.title || page.title }, description: root?.description };
}

export default async function SitePage({ params }: Props) {
  const page = await resolve(params);
  if (!page) notFound();
  return <Render config={puckConfig} data={safeUrls(page.puckData as unknown as PuckData)} />;
}
