import { Render } from "@measured/puck/rsc";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { puckConfig } from "@/config/puck.config";
import { OrderButton } from "@/components/landing/OrderButton";
import { getCurrentSession } from "@/lib/authorization";
import { demoData, demoSiteKey, featuredDemos, findDemoPage, isFeaturedDemo } from "@/lib/demo";

// Public read-only previews of the 5 featured demos (landing #exemples); the other 60 are 404 except for an admin. Seed data only, see src/lib/demo.ts.
// Params-driven page (same as /_sites): blocking navigation, no instant-navigation dev error.
export const instant = false;

type Props = { params: Promise<{ site: string; slug?: string[] }> };

export function generateStaticParams() {
  return featuredDemos.flatMap((r) => r.pages.map((p) => ({ site: demoSiteKey(r), slug: p.slug === "/" ? [] : p.slug.slice(1).split("/") })));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { site, slug } = await params;
  const found = findDemoPage(site, slug);
  if (!found || !isFeaturedDemo(found.restaurant.id)) return {};
  // absolute: like client sites, demos don't inherit the SaaS title template. noindex: they're previews, not the restaurants.
  return { title: { absolute: `${found.page.title} (démo)` }, description: found.page.description, robots: { index: false, follow: false } };
}

export default async function DemoPage({ params }: Props) {
  const { site, slug } = await params;
  const found = findDemoPage(site, slug);
  if (!found) notFound();
  const featured = isFeaturedDemo(found.restaurant.id);
  if (!featured && (await getCurrentSession())?.role !== "ADMIN") notFound();
  return (
    <>
      <Render config={puckConfig} data={demoData(found)} />
      {featured && <OrderButton restaurant={found.restaurant} />}
    </>
  );
}
