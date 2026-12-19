import { Render } from "@measured/puck/rsc";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { puckConfig } from "@/config/puck.config";
import { OrderButton } from "@/components/landing/OrderButton";
import { demoData, demoSiteKey, FEATURED_DEMO_IDS, findDemoPage } from "@/lib/demo";
import { RESTAURANTS } from "../../../../../prisma/restaurants";

// Public read-only template previews (landing #modeles). Seed data only, see src/lib/demo.ts.
// Params-driven page (same as /_sites): blocking navigation, no instant-navigation dev error.
export const instant = false;

type Props = { params: Promise<{ site: string; slug?: string[] }> };

export function generateStaticParams() {
  return RESTAURANTS.flatMap((r) => r.pages.map((p) => ({ site: demoSiteKey(r), slug: p.slug === "/" ? [] : p.slug.slice(1).split("/") })));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { site, slug } = await params;
  const found = findDemoPage(site, slug);
  if (!found) return {};
  // absolute: like client sites, demos don't inherit the SaaS title template. noindex: they're previews, not the restaurants.
  return { title: { absolute: `${found.page.title} (démo)` }, description: found.page.description, robots: { index: false, follow: false } };
}

export default async function DemoPage({ params }: Props) {
  const { site, slug } = await params;
  const found = findDemoPage(site, slug);
  if (!found) notFound();
  const featured = (FEATURED_DEMO_IDS as readonly string[]).includes(found.restaurant.id);
  return (
    <>
      <Render config={puckConfig} data={demoData(found)} />
      {featured && <OrderButton restaurant={found.restaurant} />}
    </>
  );
}
