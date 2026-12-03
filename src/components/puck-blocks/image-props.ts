// Pure helpers (client-safe): which block prop holds a canvas <img>, and immutable path access.
export type PropPath = (string | number)[];

const SKIP = new Set(["id", "puck", "editMode"]);
const ALT_KEYS = (key: string) => [`${key}Alt`, "imageAlt", "alt"];

export const getPath = (obj: unknown, path: PropPath): unknown =>
  path.reduce<unknown>((o, k) => (o == null ? undefined : (o as Record<string | number, unknown>)[k]), obj);

export function setPath<T>(obj: T, path: PropPath, value: unknown): T {
  if (!path.length) return value as T;
  const [k, ...rest] = path;
  if (path.some((p) => p === "__proto__" || p === "constructor" || p === "prototype")) return obj;
  const copy = (Array.isArray(obj) ? [...obj] : { ...(obj as object) }) as Record<string | number, unknown>;
  copy[k] = setPath(copy[k], rest, value);
  return copy as T;
}

/** The `occurrence`-th (0-based) string prop equal to `src`, depth-first in key then index order, and its alt sibling. */
export function findImageProp(
  props: Record<string, unknown>,
  src: string,
  occurrence = 0,
): { path: PropPath; altPath: PropPath | null } | null {
  let seen = 0;
  const walk = (node: unknown, path: PropPath): { path: PropPath; altPath: PropPath | null } | null => {
    if (typeof node === "string") {
      if (node !== src || seen++ !== occurrence) return null;
      const key = path[path.length - 1];
      const parent = getPath(props, path.slice(0, -1)) as Record<string, unknown>;
      const alt = typeof key === "string" ? ALT_KEYS(key).find((a) => typeof parent[a] === "string") : undefined;
      return { path, altPath: alt ? [...path.slice(0, -1), alt] : null };
    }
    if (node === null || typeof node !== "object") return null;
    for (const [k, v] of Object.entries(node)) {
      if (!Array.isArray(node) && SKIP.has(k)) continue;
      const hit = walk(v, [...path, Array.isArray(node) ? Number(k) : k]);
      if (hit) return hit;
    }
    return null;
  };
  return walk(props, []);
}
