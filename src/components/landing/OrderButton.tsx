import Link from "next/link";
import { pillPrimary } from "@/components/ui/pills";
import { orderHref, trialHref } from "@/lib/demo";
import { cn } from "@/lib/utils";
import type { RestaurantSeed } from "../../../prisma/restaurants/kit";

/** Floating « Commander ce modèle » on the featured demos: the app's pill in cobalt with a white ring (reads on dark and light themes), bottom right,
 *  bottom centre under 640 px; globals.css (`data-order-dock`) keeps the page's end clear of it and delays it on phones.
 *  Focus: the ring turns black inside a white outline, a two-tone mark seen on any theme (the white ring alone is always on). */
export function OrderButton({ restaurant }: { restaurant: RestaurantSeed }) {
  return (
    <div data-order-dock className="pointer-events-none fixed inset-x-0 bottom-0 z-50 flex flex-wrap justify-center gap-2 px-4 pb-[calc(1rem+env(safe-area-inset-bottom))] sm:justify-end sm:px-6">
      <Link href={orderHref(restaurant)} className={cn(pillPrimary, "pointer-events-auto h-11 bg-cobalt px-5 text-sm text-white shadow-lg ring-2 ring-white hover:bg-cobalt/90 focus-visible:outline-white focus-visible:ring-black")}>
        Commander ce modèle
      </Link>
      <Link href={trialHref(restaurant)} prefetch={false} className={cn(pillPrimary, "pointer-events-auto h-11 bg-white px-5 text-sm text-black shadow-lg ring-2 ring-white hover:bg-white/90 focus-visible:outline-white focus-visible:ring-black")}>
        Essayer ce modèle
      </Link>
    </div>
  );
}
