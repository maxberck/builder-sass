import "server-only"; // the demos' seed content must never reach a client bundle
import { demoData, featuredDemos } from "@/lib/demo";
import defaults from "@/lib/default-style-keys.json";
import { styleKeys } from "@/lib/style-keys";

/** What the 5 public demos render: always available to every client. */
export const FEATURED_STYLE_KEYS: ReadonlySet<string> = new Set(
  featuredDemos.flatMap((restaurant) => restaurant.pages.flatMap((page) => [...styleKeys(demoData({ restaurant, page }))])),
);

/** Every block's default style (first option, the one the editor always keeps and writes explicitly). A generated copy, checked by `styles.test.ts`: the server cannot load the block config. */
export const DEFAULT_STYLE_KEYS: ReadonlySet<string> = new Set(defaults);
