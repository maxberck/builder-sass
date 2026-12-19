// In-memory fake of the Supabase Storage endpoints order-storage.ts uses, for the e2e.
// Run: npx tsx e2e/fake-storage.ts 54399   (the app then starts with SUPABASE_URL=http://localhost:54399)
import { randomBytes } from "node:crypto";
import { createServer, type IncomingMessage, type ServerResponse } from "node:http";
import { pathToFileURL } from "node:url";

const APP_ORIGIN = "http://localhost:3100";
const MAX = 20 * 1024 * 1024;
const MIMES = ["image/jpeg", "image/png", "image/webp", "image/heic", "image/heif", "application/pdf"];
type Obj = { bytes: Buffer; mime: string; createdAt: string };

export function startFakeStorage(port: number): Promise<{ url: string; close(): Promise<void> }> {
  const objects = new Map<string, Obj>(); // key: "<bucket>/<path>"
  const buckets = new Set<string>();

  const send = (res: ServerResponse, status: number, body: unknown) => {
    res.writeHead(status, { "Content-Type": "application/json" });
    res.end(JSON.stringify(body));
  };
  const fail = (res: ServerResponse, status: number, error: string, message: string) =>
    send(res, status, { statusCode: String(status), error, message });
  const readBody = (req: IncomingMessage) =>
    new Promise<Buffer | null>((resolve) => {
      const chunks: Buffer[] = [];
      let n = 0;
      req.on("data", (c: Buffer) => {
        n += c.length;
        if (n > MAX) return resolve(null); // shortcut: too large, the rest of the stream is dropped with the connection
        chunks.push(c);
      });
      req.on("end", () => resolve(Buffer.concat(chunks)));
      req.on("error", () => resolve(null));
    });

  async function handle(req: IncomingMessage, res: ServerResponse) {
    const u = new URL(req.url ?? "/", "http://fake");
    const m = req.method ?? "GET";
    res.setHeader("Access-Control-Allow-Origin", APP_ORIGIN);
    res.setHeader("Vary", "Origin");
    if (m === "OPTIONS") {
      res.writeHead(204, {
        "Access-Control-Allow-Methods": "PUT, POST, GET, DELETE, OPTIONS",
        "Access-Control-Allow-Headers": "content-type, x-upsert, authorization, apikey, cache-control, x-client-info",
        "Access-Control-Max-Age": "600",
      });
      return res.end();
    }
    const p = u.pathname.replace(/^\/storage\/v1/, "");
    const dec = (s: string) => s.split("/").map(decodeURIComponent).join("/");

    // Browser endpoints: authorised by the token, no apikey.
    let r: RegExpMatchArray | null;
    if (m === "PUT" && (r = p.match(/^\/object\/upload\/sign\/([^/]+)\/(.+)$/))) {
      if (!u.searchParams.get("token")) return fail(res, 400, "InvalidJWT", "token required");
      const mime = (req.headers["content-type"] ?? "").split(";")[0].trim().toLowerCase();
      if (!MIMES.includes(mime)) return fail(res, 415, "invalid_mime_type", `mime type ${mime} is not supported`);
      const tooBig = () => fail(res, 413, "Payload too large", "The object exceeded the maximum allowed size");
      if (Number(req.headers["content-length"] ?? 0) > MAX) return tooBig();
      const bytes = await readBody(req);
      if (!bytes) return tooBig();
      objects.set(`${r[1]}/${dec(r[2])}`, { bytes, mime, createdAt: new Date().toISOString() });
      return send(res, 200, { Key: `${r[1]}/${dec(r[2])}` });
    }
    if ((m === "GET" || m === "HEAD") && (r = p.match(/^\/object\/sign\/([^/]+)\/(.+)$/))) {
      if (!u.searchParams.get("token")) return fail(res, 400, "InvalidJWT", "token required");
      const o = objects.get(`${r[1]}/${dec(r[2])}`);
      if (!o) return fail(res, 404, "not_found", "Object not found");
      const name = u.searchParams.get("download");
      res.writeHead(200, {
        "Content-Type": o.mime,
        "Content-Length": String(o.bytes.length),
        ...(name !== null ? { "Content-Disposition": `attachment; filename*=UTF-8''${encodeURIComponent(name)}` } : {}),
      });
      return res.end(m === "HEAD" ? undefined : o.bytes);
    }

    // Server endpoints: apikey required.
    if (!req.headers["apikey"]) return fail(res, 401, "Unauthorized", "Invalid Compact JWS");
    const raw = await readBody(req);
    let body: Record<string, unknown> = {};
    if (raw?.length) {
      try {
        body = JSON.parse(raw.toString("utf8"));
      } catch {
        return fail(res, 400, "Bad Request", "invalid JSON");
      }
    } else if (m !== "GET" && String(req.headers["content-type"]).includes("json")) {
      return fail(res, 400, "Bad Request", "Unexpected end of JSON input"); // like the real one
    }

    if (m === "POST" && (r = p.match(/^\/object\/upload\/sign\/([^/]+)\/(.+)$/)))
      return send(res, 200, { url: `/object/upload/sign/${r[1]}/${r[2]}?token=${randomBytes(16).toString("hex")}` });
    if (m === "POST" && (r = p.match(/^\/object\/sign\/([^/]+)\/(.+)$/))) {
      if (!objects.has(`${r[1]}/${dec(r[2])}`)) return fail(res, 404, "not_found", "Object not found");
      return send(res, 200, { signedURL: `/object/sign/${r[1]}/${r[2]}?token=${randomBytes(16).toString("hex")}` });
    }
    if (m === "POST" && (r = p.match(/^\/object\/list\/([^/]+)$/))) {
      const dir = String(body.prefix ?? "").replace(/\/+$/, "");
      const start = dir ? `${r[1]}/${dir}/` : `${r[1]}/`;
      const rows = new Map<string, unknown>();
      for (const [key, o] of objects) {
        if (!key.startsWith(start)) continue;
        const [head, ...tail] = key.slice(start.length).split("/");
        rows.set(
          head,
          tail.length
            ? { name: head, id: null, updated_at: null, created_at: null, last_accessed_at: null, metadata: null }
            : { name: head, id: randomBytes(8).toString("hex"), created_at: o.createdAt, updated_at: o.createdAt, metadata: { size: o.bytes.length, mimetype: o.mime } },
        );
      }
      const limit = Number(body.limit ?? 100);
      const offset = Number(body.offset ?? 0);
      return send(res, 200, [...rows.values()].slice(offset, offset + limit));
    }
    if (m === "DELETE" && (r = p.match(/^\/object\/([^/]+)$/))) {
      const bucket = r[1];
      const gone = (Array.isArray(body.prefixes) ? (body.prefixes as string[]) : []).filter((x) => objects.delete(`${bucket}/${x}`));
      return send(res, 200, gone.map((name) => ({ name })));
    }

    // Buckets (storage-setup.ts)
    if ((r = p.match(/^\/bucket\/([^/]+)$/))) {
      if (m === "GET" && buckets.has(r[1])) return send(res, 200, { id: r[1], name: r[1] });
      if (m === "PUT" && buckets.has(r[1])) return send(res, 200, { message: "Successfully updated" });
      if (m === "GET" || m === "PUT") return fail(res, 404, "Bucket not found", "Bucket not found");
    }
    if (p === "/bucket" && m === "POST") {
      buckets.add(String(body.id ?? body.name));
      return send(res, 200, { name: body.name });
    }
    return fail(res, 404, "not_found", `no route ${m} ${p}`);
  }

  const server = createServer((req, res) => {
    handle(req, res).catch(() => (res.headersSent ? res.end() : fail(res, 500, "Internal", "fake storage error")));
  });
  return new Promise((resolve, reject) => {
    server.once("error", reject);
    server.listen(port, () =>
      resolve({
        url: `http://localhost:${port}`,
        close: () =>
          new Promise<void>((done) => {
            server.closeAllConnections();
            server.close(() => done());
          }),
      }),
    );
  });
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  startFakeStorage(Number(process.argv[2] ?? 54399)).then((s) => console.log(`fake storage on ${s.url}`));
}
