// Run: npx tsx --conditions=react-server --env-file=.env src/lib/media-store.test.ts  (hits the real database, temporary users + sites)
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { prisma } from "./prisma";
import { MAX_BYTES, SITE_QUOTA, mediaUrl, parseMediaFile } from "./media";
import { mediaChecks } from "./rate-limit";
import { readMedia, storeMedia } from "./media-store";

const run = randomUUID().slice(0, 8);
const userIds: string[] = [];
const siteIds: string[] = [];
const mediaIds: string[] = [];
const rateKeys: string[] = [];

async function client(n: string) {
  const u = await prisma.user.create({
    data: { email: `e2e-media-${run}-${n}@example.test`, passwordHash: "x", role: "CLIENT", mustChangePassword: false },
  });
  userIds.push(u.id);
  const site = await prisma.site.create({ data: { name: `e2e-media-${run}-${n}`, ownerId: u.id } });
  siteIds.push(site.id);
  rateKeys.push(...mediaChecks(u.id, site.id).map((c) => c[0]));
  return { session: { uid: u.id, role: "CLIENT" as const, mcp: false }, siteId: site.id };
}

const ascii = (s: string) => [...s].map((c) => c.charCodeAt(0));
const seg = (marker: number, payload: number[]) => [0xff, marker, (payload.length + 2) >> 8, (payload.length + 2) & 0xff, ...payload];
const JPEG = new Uint8Array([
  0xff, 0xd8,
  ...seg(0xe0, [...ascii("JFIF\0"), 1, 1, 0, 0, 1, 0, 1, 0, 0]),
  ...seg(0xe1, ascii("Exif\0\0MM GPS 48.8566 2.3522")),
  ...seg(0xdb, [0, 1, 2, 3]),
  ...seg(0xda, [1, 1, 0, 0, 0x3f, 0]),
  0x12, 0x34, 0x56, 0xff, 0xd9,
]);
const PNG = new Uint8Array([0x89, ...ascii("PNG\r\n\x1a\n"), 0]);
const has = (b: Uint8Array, s: string) => Buffer.from(b).includes(s);

const HOST = "localhost:3100";
const ORIGIN = "http://localhost:3100";
const err = (status: number, error: string) => ({ status, body: { ok: false, error } });

async function main() {
  const a = await client("a");
  const b = await client("b");
  const up = (who: { session: { uid: string; role: "CLIENT"; mcp: boolean } } | null, siteId: unknown, file: unknown, origin: string | null = ORIGIN) =>
    storeMedia({ session: who?.session ?? null, origin, host: HOST, siteId, file });
  const jpg = () => new File([JPEG], "x.jpg");

  // Origin first (anti-CSRF), then session.
  assert.deepEqual(await up(a, a.siteId, jpg(), "https://evil.test"), err(403, "origin"));
  assert.deepEqual(await up(a, a.siteId, jpg(), null), err(403, "origin"));
  assert.deepEqual(await up(a, a.siteId, jpg(), "not a url"), err(403, "origin"));
  assert.deepEqual(await up(null, a.siteId, jpg()), err(401, "auth"));
  // A temporary password not yet replaced (mustChangePassword) has no rights anywhere else (requireUser): none here either.
  assert.deepEqual(await up({ session: { ...a.session, mcp: true } }, a.siteId, jpg()), err(401, "auth"));

  // Another client's site, missing site, non-string siteId: indistinguishable 404.
  assert.deepEqual(await up(b, a.siteId, jpg()), err(404, "not-found"));
  assert.deepEqual(await up(a, `missing-${run}`, jpg()), err(404, "not-found"));
  assert.deepEqual(await up(a, 42, jpg()), err(404, "not-found"));

  // Size, then type (magic bytes, structure).
  assert.deepEqual(await up(a, a.siteId, "not a file"), err(413, "too-big"));
  assert.deepEqual(await up(a, a.siteId, new File([new Uint8Array(MAX_BYTES + 1)], "big.jpg")), err(413, "too-big"));
  assert.deepEqual(await up(a, a.siteId, new File(['<svg xmlns="http://www.w3.org/2000/svg"/>'], "x.jpg")), err(415, "type"));
  assert.deepEqual(await up(a, a.siteId, new File([JPEG.subarray(0, 8)], "x.jpg")), err(415, "type"));

  // Valid JPEG: stored without its EXIF/GPS segment, readable by its URL name only.
  assert.ok(has(JPEG, "Exif") && has(JPEG, "GPS"));
  const ok = await up(a, a.siteId, jpg());
  assert.equal(ok.status, 201);
  assert.ok(ok.body.ok);
  const name = ok.body.url.replace("/api/media/", "");
  const parsed = parseMediaFile(name);
  assert.ok(parsed);
  mediaIds.push(parsed.id);
  assert.equal(ok.body.url, mediaUrl(parsed.id, "image/jpeg"));
  const read = await readMedia(name);
  assert.ok(read);
  assert.equal(read.mime, "image/jpeg");
  assert.ok(!has(read.bytes, "Exif") && !has(read.bytes, "GPS"));
  assert.ok(has(read.bytes, "JFIF"));
  assert.equal(await readMedia(`${parsed.id}.png`), null);
  assert.equal(await readMedia("../etc/passwd"), null);
  assert.equal(await readMedia(`${parsed.id}.jpg.svg`), null);

  // Quota: the site's existing photos already fill it.
  const full = await prisma.media.create({
    data: { id: `quota-${run}`, siteId: a.siteId, mime: "image/png", bytes: Buffer.from(PNG), size: SITE_QUOTA },
  });
  mediaIds.push(full.id);
  assert.deepEqual(await up(a, a.siteId, jpg()), err(413, "quota"));

  // Rate limit: 30 uploads per user per hour, the 31st is throttled.
  for (let i = 0; i < 30; i++) {
    const r = await up(b, b.siteId, new File([PNG], "x.png"));
    assert.equal(r.status, 201, `upload ${i + 1}`);
    if (r.body.ok) mediaIds.push(parseMediaFile(r.body.url.replace("/api/media/", ""))!.id);
  }
  assert.deepEqual(await up(b, b.siteId, new File([PNG], "x.png")), err(429, "rate"));

  // Deleting a site keeps its photos (a clone may still show them).
  await prisma.site.delete({ where: { id: a.siteId } });
  const kept = await prisma.media.findUnique({ where: { id: parsed.id } });
  assert.ok(kept);
  assert.equal(kept.siteId, null);

  console.log("media-store.test.ts: all assertions passed");
}

main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.media.deleteMany({ where: { OR: [{ id: { in: mediaIds } }, { siteId: { in: siteIds } }] } }).catch(() => {});
    await prisma.site.deleteMany({ where: { id: { in: siteIds } } }).catch(() => {});
    await prisma.user.deleteMany({ where: { id: { in: userIds } } }).catch(() => {});
    await prisma.rateLimit.deleteMany({ where: { key: { in: rateKeys } } }).catch(() => {});
    await prisma.$disconnect();
  });
