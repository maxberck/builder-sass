// Run: npx tsx src/lib/media.test.ts
import assert from "node:assert/strict";
import { unsafeUrl } from "@/app/editor/[siteId]/slug";
import { MAX_BYTES, MEDIA_EXT, SITE_QUOTA, mediaUrl, parseMediaFile, readCapped, sniffImage, stripJpegMetadata } from "./media";

const ascii = (s: string) => Uint8Array.from(s, (c) => c.charCodeAt(0));
const jpeg = Uint8Array.from([0xff,0xd8, 0xff,0xe0,0,4,0x4a,0x46, 0xff,0xe1,0,6,0x45,0x78,0x69,0x66, 0xff,0xfe,0,3,0x41, 0xff,0xda,0,2, 1,2,3, 0xff,0xd9]);
assert.equal(sniffImage(jpeg), "image/jpeg");
assert.equal(sniffImage(Uint8Array.from([0x89,0x50,0x4e,0x47,0x0d,0x0a,0x1a,0x0a,0])), "image/png");
assert.equal(sniffImage(ascii("RIFF\0\0\0\0WEBPVP8 ")), "image/webp");
assert.equal(sniffImage(ascii("\0\0\0\x1cftypavif\0\0\0\0")), "image/avif");
assert.equal(sniffImage(ascii("\0\0\0\x1cftypmif1\0\0\0\0avis")), "image/avif"); // compatible brand
for (const bad of ["<svg xmlns=", "GIF89a", "RIFF\0\0\0\0WAVEfmt ", "\0\0\0\x1cftypheic\0\0\0\0", "", "<html>\x89PNG"]) assert.equal(sniffImage(ascii(bad)), null, bad);
const out = stripJpegMetadata(jpeg)!;
assert.deepEqual([...out], [0xff,0xd8, 0xff,0xe0,0,4,0x4a,0x46, 0xff,0xda,0,2, 1,2,3, 0xff,0xd9]);
assert.equal(stripJpegMetadata(Uint8Array.from([0xff,0xd8,0xff,0xe1,0,40,1])), null);
assert.equal(stripJpegMetadata(Uint8Array.from([0xff,0xd8,0x00])), null);
assert.equal(stripJpegMetadata(Uint8Array.from([0x00,0x01,0x02])), null);
assert.equal(unsafeUrl(mediaUrl("a".repeat(43), "image/webp")), null);
assert.equal(mediaUrl("a".repeat(43), "image/webp"), `/api/media/${"a".repeat(43)}.webp`);
assert.deepEqual(parseMediaFile(`${"a".repeat(43)}.png`), { id: "a".repeat(43), ext: "png" });
for (const f of ["../x.png", `${"a".repeat(43)}.svg`, `${"a".repeat(42)}.png`, `${"a".repeat(43)}.png/..`]) assert.equal(parseMediaFile(f), null, f);
assert.equal(MAX_BYTES, 3 * 1024 * 1024);
assert.equal(SITE_QUOTA, 100 * 1024 * 1024);
assert.equal(MEDIA_EXT["image/jpeg"], "jpg");

// readCapped: stops (null) past the cap even without content-length, returns the exact bytes otherwise.
const stream = (...parts: number[][]) => new ReadableStream<Uint8Array>({ start(c) { for (const p of parts) c.enqueue(Uint8Array.from(p)); c.close(); } });
(async () => {
  assert.deepEqual([...(await readCapped(stream([1, 2], [3]), 3))!], [1, 2, 3]);
  assert.equal(await readCapped(stream([1, 2], [3, 4]), 3), null);
  assert.deepEqual([...(await readCapped(null, 3))!], []);
  console.log("media.test ok");
})().catch((e) => { console.error(e); process.exitCode = 1; });
