/** Page slug from the editor's `?slug=` param: "/" or lowercase "/seg/seg" (what the public site route looks up), else "/". */
export function editorSlug(raw: string | string[] | undefined) {
  const s = Array.isArray(raw) ? raw[0] : raw;
  return s && /^(\/[a-z0-9-]+)+$/.test(s) ? s : "/";
}

/** Root props for a page that has no saved data yet: inherits the home page's theme so the site stays consistent. */
export function newPageRoot(slug: string, homeRoot: Record<string, unknown> | undefined): { title: string; theme?: string } {
  const theme = homeRoot?.theme;
  if (slug === "/") return { title: "Home" };
  return typeof theme === "string" && theme ? { title: "", theme } : { title: "" };
}
