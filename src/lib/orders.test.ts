// Run: npx tsx src/lib/orders.test.ts
import assert from "node:assert/strict";
import { modelFromKey, modelName } from "./demo";
import { MAX_FILE_BYTES, MAX_FILES, canMoveTo, checkUpload, ownsPath, parseOrderForm, purgeDue, type FieldError } from "./orders";

// The route key is demoSiteKey (domain without .localhost): "kuro-izakaya", not "kuro".
assert.equal(modelFromKey("kuro-izakaya")?.id, "demo-resto-kuro");
assert.equal(modelFromKey("une-demo-non-mise-en-avant"), null);
assert.equal(modelFromKey(["kuro-izakaya"]), null);
assert.equal(modelName(null), "Autre style");
assert.equal(modelName("demo-resto-kuro"), "Kuro Izakaya");
assert.equal(modelName("demo-resto-disparu"), "demo-resto-disparu");
// champs
const ok = { cuisine: " Ramen ", clientele: "Étudiants", ambiance: "", styleWish: "", notes: "" };
const no = { otherStyle: false, needsName: false };
assert.deepEqual(parseOrderForm(ok, no), { value: { ...ok, cuisine: "Ramen" } });
assert.equal((parseOrderForm({ ...ok, cuisine: "" }, no) as FieldError).field, "cuisine");
assert.equal((parseOrderForm({ ...ok, clientele: "x".repeat(501) }, no) as FieldError).field, "clientele");
assert.equal((parseOrderForm(ok, { otherStyle: true, needsName: false }) as FieldError).field, "styleWish");
assert.equal((parseOrderForm(ok, { otherStyle: false, needsName: true }) as FieldError).field, "restaurantName");
assert.ok("error" in parseOrderForm({ ...ok, notes: "a\u0000b" }, no)); // control chars
// ZWJ / ZWNJ emoji (👨‍🍳, ❤️‍🔥) are text, not control characters
assert.ok("value" in parseOrderForm({ ...ok, cuisine: "Chef \u{1F468}\u200D\u{1F373}", notes: "\u2764\uFE0F\u200D\u{1F525}\nok" }, no));
assert.ok("value" in parseOrderForm({ ...ok, ambiance: "a\u200Cb" }, no));
assert.ok("error" in parseOrderForm({ ...ok, cuisine: "a\u0007b" }, no)); // still refused in a single-line field
assert.ok("error" in parseOrderForm({ ...ok, notes: "a\u200Eb" }, no)); // other format chars still refused
assert.ok("error" in parseOrderForm({ ...ok, cuisine: "a\nb" }, no)); // newline only in long fields
assert.deepEqual(parseOrderForm({ ...ok, notes: "a\nb" }, no), { value: { ...ok, cuisine: "Ramen", notes: "a\nb" } });
// Browsers send line breaks as CRLF: a full-length text made of them still passes; a huge one is refused before the clean-up (40 000 spaces took 2 s).
assert.ok("value" in parseOrderForm({ ...ok, notes: `a${"\r\n".repeat(1998)}b` }, no));
const orderStart = performance.now();
assert.equal((parseOrderForm({ ...ok, notes: `a${" ".repeat(40_000)}b` }, no) as FieldError).field, "notes");
assert.ok(performance.now() - orderStart < 500, "oversized field refused without cleaning it");
// fichiers
assert.deepEqual(checkUpload({ name: "IMG_1.HEIC", size: 5e6, type: "image/heic" }, 0), { value: { ext: "heic" } });
assert.ok("error" in checkUpload({ name: "a.html", size: 10, type: "text/html" }, 0));
assert.ok("error" in checkUpload({ name: "a.jpg", size: MAX_FILE_BYTES + 1, type: "image/jpeg" }, 0));
assert.ok("error" in checkUpload({ name: "a.jpg", size: 0, type: "image/jpeg" }, 0));
assert.ok("error" in checkUpload({ name: "a.jpg", size: 10, type: "image/jpeg" }, MAX_FILES));
assert.ok(ownsPath("u1/up1/abc.jpg", "u1", "up1"));
for (const p of ["u2/up1/abc.jpg", "u1/up2/abc.jpg", "u1/up1/../x.jpg", "u1/up1/sub/abc.jpg", "u1/up1/"]) assert.ok(!ownsPath(p, "u1", "up1"), p);
// statuts
assert.ok(canMoveTo("RECEIVED", "IN_PROGRESS") && canMoveTo("IN_PROGRESS", "DELIVERED") && canMoveTo("RECEIVED", "CANCELLED"));
for (const [a, b] of [["DELIVERED", "IN_PROGRESS"], ["CANCELLED", "RECEIVED"], ["DELIVERED", "CANCELLED"], ["RECEIVED", "RECEIVED"], ["RECEIVED", "NOPE"]]) assert.ok(!canMoveTo(a, b), `${a}->${b}`);
// purge
const day = 86_400_000, now = new Date("2027-02-01T00:00:00Z");
assert.ok(purgeDue({ status: "DELIVERED", statusAt: new Date(+now - 30 * day), filesPurgedAt: null }, now));
assert.ok(!purgeDue({ status: "DELIVERED", statusAt: new Date(+now - 29 * day), filesPurgedAt: null }, now));
assert.ok(!purgeDue({ status: "IN_PROGRESS", statusAt: new Date(+now - 90 * day), filesPurgedAt: null }, now));
assert.ok(!purgeDue({ status: "CANCELLED", statusAt: new Date(+now - 90 * day), filesPurgedAt: now }, now));
console.log("orders ok");
