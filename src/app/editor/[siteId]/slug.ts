import { SLOT_RULES, slotRulesOf } from "@/config/slots";

/** Page slug from the editor's `?slug=` param: "/" or lowercase "/seg/seg" (what the public site route looks up), else "/". */
export function editorSlug(raw: string | string[] | undefined) {
  const s = Array.isArray(raw) ? raw[0] : raw;
  return s && /^(\/[a-z0-9-]+)+$/.test(s) ? s : "/";
}

/** Editor link that opens `slug` of a site. */
export const editorHref = (siteId: string, slug: string) => (slug === "/" ? `/editor/${siteId}` : `/editor/${siteId}?slug=${encodeURIComponent(slug)}`);

export const pageLabel = (slug: string) => (slug === "/" ? "accueil" : slug);

/** Pages of the editor's switcher, home first: all stored slugs, plus the open page when it isn't saved yet. */
export const editorPages = (stored: string[], current: string) => [...new Set(["/", ...stored, current])].sort();

/** Root props for a page that has no saved data yet: inherits the home page's theme so the site stays consistent. */
export function newPageRoot(slug: string, homeRoot: Record<string, unknown> | undefined): { title: string; theme?: string } {
  const theme = homeRoot?.theme;
  if (slug === "/") return { title: "Home" };
  return typeof theme === "string" && theme ? { title: "", theme } : { title: "" };
}

type Block = { type: string; props: { id: string } };

/** A page with no saved blocks starts with these (clients can't insert, so Navbar and Footer are pre-placed). */
export const BLANK_PAGE: Block[] = [
  { type: "Navbar", props: { id: "Navbar-initial" } },
  { type: "Footer", props: { id: "Footer-initial" } },
];

/** Section order is locked: a save must keep the same blocks (type + id) in the same order, also inside slot props, with no nested zones. */
export function sameStructure(before: Block[], after: unknown, zones?: unknown, slots: typeof SLOT_RULES = SLOT_RULES) {
  // Exact strings: a server-action payload can carry arrays (["Hero"] stringifies to "Hero") or shift a ":" between type and id.
  const same = (b: unknown, s: Block) => {
    const x = b as Partial<Block> | null;
    return typeof s.props?.id === "string" && x?.type === s.type && x?.props?.id === s.props.id;
  };
  // `before` is stored data (trusted), `after` is the untrusted payload; a missing slot counts as [].
  const walk = (bs: Block[], xs: unknown): boolean => {
    if (!Array.isArray(xs) || xs.length !== bs.length) return false;
    return bs.every((b, i) => {
      if (!same(xs[i], b)) return false;
      const rules = slotRulesOf(b.type, slots);
      if (!rules) return true;
      const bp = b.props as Record<string, unknown>;
      const ap = (xs[i] as Block).props as Record<string, unknown>;
      return Object.keys(rules).every((k) => walk((bp[k] as Block[] | undefined) ?? [], ap[k] ?? []));
    });
  };
  return walk(before, after) && (zones === undefined || (typeof zones === "object" && zones !== null && Object.keys(zones).length === 0));
}

// Browsers drop control chars inside a URL ("java\tscript:", "/\t/evil.com" -> "//evil.com") and read "\\" as "/": refuse both outright.
const MANGLED = /[\x00-\x1f\x7f\\]/;
/** A path of this site ("/x", never "//host" nor "/\\host"). */
const sitePath = (s: string) => /^\/(?![/\\])/.test(s);
/** « Lien de l'image »: https or a site path (/api/media/…). Empty = no image. */
export const isImageLink = (v: string) => v === "" || (!MANGLED.test(v) && (v.startsWith("https://") || sitePath(v)));
/** Button, booking, map and nav links: https, mailto, tel, a site path or an #anchor. Empty = no link. http: is refused (decision pending). */
export const isLink = (v: string) => v === "" || (!MANGLED.test(v) && (/^(https:\/\/|mailto:|tel:|#)/i.test(v) || sitePath(v)));
/** Any other string (text) only must not be a script-capable URL, in case a block uses it as one. */
const notScript = (v: string) => {
  const s = v.replace(/[\x00-\x20]/g, "");
  return !/^(javascript|vbscript|data):/i.test(s) || /^data:image\//i.test(s);
};
/** Rule for a prop by its key: images (image, url, imageUrl, *Image), links (href, *Href, *Url), else the deny-list. */
const ruleFor = (key: string) =>
  /^(image|url|imageUrl)$|Image$/.test(key) ? isImageLink : /^href$|Href$|Url$/.test(key) ? isLink : notScript;

/**
 * First string in `v` its key's rule refuses, else null. Enforced on save (savePage, proposals) and, through safeUrls, on render.
 * Array items take the array's key (links: [{ href }] is checked by `href`, images: ["…"] by `images`).
 */
export function unsafeUrl(v: unknown, key = ""): string | null {
  if (typeof v === "string") return ruleFor(key)(v.trim()) ? null : v;
  if (v && typeof v === "object") for (const [k, x] of Object.entries(v)) { const u = unsafeUrl(x, Array.isArray(v) ? key : k); if (u !== null) return u; }
  return null;
}

/** Copy of stored page data with every value unsafeUrl refuses replaced by "" (render-time defence in depth). */
export function safeUrls<T>(v: T, key = ""): T {
  if (typeof v === "string") return (ruleFor(key)(v.trim()) ? v : "") as T;
  if (Array.isArray(v)) return v.map((x) => safeUrls(x, key)) as T;
  if (v && typeof v === "object") return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, safeUrls(x, k)])) as T;
  return v;
}

export type EditorPermissions ={ canInsert: boolean; canDelete: boolean; canReorder: boolean };
/** Section order locked for every role (content-only editing); savePageAction enforces it too. */
export const LOCKED_LAYOUT: EditorPermissions = { canInsert: false, canDelete: false, canReorder: false };

/** Puck permissions for a role. Insert and duplicate are drags into a zone, so both follow `canInsert`. */
export const puckPermissions = (p: EditorPermissions) => ({
  insert: p.canInsert,
  duplicate: p.canInsert,
  delete: p.canDelete,
  drag: p.canReorder,
});
