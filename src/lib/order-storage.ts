import "server-only";

export const ORDER_BUCKET = "commandes";

export type StoredObject = { path: string; size: number; mime: string; createdAt: Date };
export interface OrderStorage {
  signUpload(path: string): Promise<string>; // absolute URL the browser PUTs the file to (valid 2 h)
  list(prefix: string): Promise<StoredObject[]>; // every object under prefix, recursive
  remove(paths: string[]): Promise<void>; // batches internally
  signDownload(path: string, filename: string, expiresIn: number): Promise<string>; // forced download
}

/** Origin of SUPABASE_URL (for the CSP connect-src), null when unset or invalid. */
export function storageOrigin(env: NodeJS.ProcessEnv = process.env): string | null {
  try {
    return env.SUPABASE_URL?.trim() ? new URL(env.SUPABASE_URL.trim()).origin : null;
  } catch {
    return null;
  }
}

// Dot segments would be normalised away by URL and reach another bucket/object with the secret key.
const enc = (p: string) =>
  p
    .split("/")
    .map((s) => {
      if (s === "" || s === "." || s === "..") throw new Error("storage: invalid path");
      return encodeURIComponent(s);
    })
    .join("/");
const PAGE = 100;
const REMOVE_BATCH = 100;

export function supabaseStorage(env: NodeJS.ProcessEnv = process.env): OrderStorage {
  const origin = storageOrigin(env);
  const key = env.SUPABASE_SECRET_KEY?.trim();
  if (!origin || !key) throw new Error("SUPABASE_URL and SUPABASE_SECRET_KEY are required");
  const api = `${origin}/storage/v1`;

  // Errors name the operation and status only: never the key, never the response body.
  async function call(op: string, method: string, path: string, body: unknown = {}): Promise<unknown> {
    let res: Response;
    try {
      // nosemgrep: server-fetch-dynamic-url -- base = origin of the server env SUPABASE_URL, path built from server ids (enc() refuses dot segments)
      res = await fetch(`${api}${path}`, {
        method,
        headers: { apikey: key!, "Content-Type": "application/json" },
        signal: AbortSignal.timeout(8000),
        body: JSON.stringify(body), // Storage 400s on a JSON content-type with an empty body
      });
    } catch {
      throw new Error(`storage ${op}: request failed`);
    }
    if (!res.ok) throw new Error(`storage ${op}: HTTP ${res.status}`);
    return res.json();
  }

  async function listDir(dir: string, out: StoredObject[]): Promise<void> {
    for (let offset = 0; ; offset += PAGE) {
      const rows = (await call("list", "POST", `/object/list/${ORDER_BUCKET}`, { prefix: dir, limit: PAGE, offset })) as {
        name: string;
        id: string | null;
        created_at: string | null;
        metadata: { size?: number; mimetype?: string } | null;
      }[];
      for (const r of rows) {
        const path = dir ? `${dir.replace(/\/$/, "")}/${r.name}` : r.name;
        if (r.id === null) await listDir(path, out); // folder entry
        else out.push({ path, size: r.metadata?.size ?? 0, mime: r.metadata?.mimetype ?? "", createdAt: new Date(r.created_at ?? Date.now()) }); // missing date = now: an age-based purge keeps the file longer, never deletes it early
      }
      if (rows.length < PAGE) return;
    }
  }

  return {
    async signUpload(path) {
      const { url } = (await call("signUpload", "POST", `/object/upload/sign/${ORDER_BUCKET}/${enc(path)}`)) as { url: string };
      return `${api}${url}`;
    },
    async list(prefix) {
      const out: StoredObject[] = [];
      await listDir(prefix, out);
      return out;
    },
    async remove(paths) {
      for (let i = 0; i < paths.length; i += REMOVE_BATCH)
        await call("remove", "DELETE", `/object/${ORDER_BUCKET}`, { prefixes: paths.slice(i, i + REMOVE_BATCH) });
    },
    async signDownload(path, filename, expiresIn) {
      const { signedURL } = (await call("signDownload", "POST", `/object/sign/${ORDER_BUCKET}/${enc(path)}`, { expiresIn })) as { signedURL: string };
      return `${api}${signedURL}&download=${encodeURIComponent(filename)}`;
    },
  };
}
