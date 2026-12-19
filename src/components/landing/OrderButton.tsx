import Link from "next/link";
import { pillPrimary } from "@/components/ui/pills";
import { orderHref } from "@/lib/demo";
import { cn } from "@/lib/utils";
import type { RestaurantSeed } from "../../../prisma/restaurants/kit";

/** Floating « Commander ce modèle » on the featured demos: the app's own pill (not the restaurant theme), bottom right, bottom centre under 640 px. */
export function OrderButton({ restaurant }: { restaurant: RestaurantSeed }) {
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-50 flex justify-center px-4 pb-[calc(1rem+env(safe-area-inset-bottom))] sm:justify-end sm:px-6">
      <Link href={orderHref(restaurant)} className={cn(pillPrimary, "pointer-events-auto h-11 px-5 text-sm shadow-lg")}>
        Commander ce modèle
      </Link>
    </div>
  );
}
