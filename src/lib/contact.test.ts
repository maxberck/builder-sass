// Run: npx tsx src/lib/contact.test.ts
import assert from "node:assert/strict";
import { CONTACT_LIMITS, isBot, MAX_BODY, parseContact, readJson } from "./contact";

const valid = { name: "  Jeanne Dupont ", email: " Jeanne@Example.COM ", phone: " +32 (0)2 123-45-67 ", message: " Bonjour\nJ'ai une question. ", sourcePath: "/contact" };

assert.deepEqual(parseContact(valid), {
  senderName: "Jeanne Dupont",
  senderEmail: "jeanne@example.com",
  phone: "+32 (0)2 123-45-67",
  message: "Bonjour\nJ'ai une question.",
  sourcePath: "/contact",
});

// Max lengths: limit passes, limit + 1 fails.
const at = (n: number) => "a".repeat(n);
assert.ok(parseContact({ ...valid, name: at(CONTACT_LIMITS.name) }));
assert.equal(parseContact({ ...valid, name: at(CONTACT_LIMITS.name + 1) }), null);
assert.equal(parseContact({ ...valid, message: at(CONTACT_LIMITS.message + 1) }), null);
assert.equal(parseContact({ ...valid, email: `${at(CONTACT_LIMITS.email)}@x.be` }), null);
assert.equal(parseContact({ ...valid, phone: "1".repeat(CONTACT_LIMITS.phone + 1) }), null);

// Required fields, whitespace-only counts as empty.
assert.equal(parseContact({ ...valid, name: "   " }), null);
assert.equal(parseContact({ ...valid, message: "\n\t " }), null);
assert.equal(parseContact({ ...valid, email: "not-an-email" }), null);
assert.equal(parseContact({ ...valid, email: undefined }), null);

// Phone is optional but restricted.
assert.equal(parseContact({ ...valid, phone: "" })?.phone, null);
assert.equal(parseContact({ ...valid, phone: undefined })?.phone, null);
assert.equal(parseContact({ ...valid, phone: "<b>" }), null);

// Non-string fields and non-object bodies are rejected.
assert.equal(parseContact({ ...valid, name: ["x"] }), null);
assert.equal(parseContact({ ...valid, message: 42 }), null);
for (const b of [null, undefined, [], "x", 1]) assert.equal(parseContact(b), null);

// sourcePath is informational: anything odd falls back to "/".
for (const p of ["//evil.com", "https://x.be", "", 5, undefined, `/${at(CONTACT_LIMITS.path)}`]) {
  assert.equal(parseContact({ ...valid, sourcePath: p })?.sourcePath, "/", String(p));
}

assert.equal(isBot({ ...valid, website: "http://spam" }), true);
assert.equal(isBot({ ...valid, website: "" }), false);
assert.equal(isBot(valid), false);
assert.equal(isBot(null), false);

// Raw body: oversized or malformed JSON becomes undefined (-> 400 invalid), never a throw.
assert.deepEqual(readJson('{"a":1}'), { a: 1 });
assert.equal(readJson("{nope"), undefined);
assert.equal(readJson(""), undefined);
assert.equal(readJson(`"${"a".repeat(MAX_BODY)}"`), undefined);

console.log("contact tests passed");
