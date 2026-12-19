import "server-only"; // the demos' seed content must never reach a client bundle
import { demoData, featuredDemos } from "@/lib/demo";
import { styleKeys } from "@/lib/style-keys";

/** What the 5 public demos render: always available to every client. */
export const FEATURED_STYLE_KEYS: ReadonlySet<string> = new Set(
  featuredDemos.flatMap((restaurant) => restaurant.pages.flatMap((page) => [...styleKeys(demoData({ restaurant, page }))])),
);
