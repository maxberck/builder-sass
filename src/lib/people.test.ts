// Run: npx tsx src/lib/people.test.ts
import assert from "node:assert/strict";
import { cleanName, cleanSiteName, displayName, parseCreatedAt, toDateTimeLocal } from "./people";

assert.deepEqual(cleanName("  jean   pierre "), { value: "jean pierre" });
assert.deepEqual(cleanName("Zoë-Anne O’Brien"), { value: "Zoë-Anne O’Brien" });
assert.deepEqual(cleanName(""), { value: "" });
assert.deepEqual(cleanName("e\u0301"), { value: "é" }); // NFC
for (const bad of ["<script>", "a\u0000b", "x".repeat(61), "Jean2", "a\tb", 42, "a\u200bb"])
  assert.ok("error" in cleanName(bad), `rejects ${JSON.stringify(bad)}`);

assert.ok("error" in cleanSiteName("  "));
assert.ok("error" in cleanSiteName("x".repeat(81)));
assert.ok("error" in cleanSiteName("a\nb"));
assert.ok("error" in cleanSiteName(undefined));
assert.deepEqual(cleanSiteName(" Kuro "), { value: "Kuro" });

const now = new Date("2026-12-03T12:00:00Z");
const ok = parseCreatedAt("2024-05-01T10:30", now);
assert.ok("value" in ok && ok.value.getFullYear() === 2024 && ok.value.getMonth() === 4 && ok.value.getHours() === 10);
for (const bad of ["1999-12-31T23:59", "2027-01-01T00:00", "nope", "", null, "2024-02-30T10:00", "2024-05-01"])
  assert.ok("error" in parseCreatedAt(bad, now), `rejects ${JSON.stringify(bad)}`);

assert.equal(displayName({ firstName: "Léa", lastName: "Roy", email: "l@x.be" }), "Léa Roy");
assert.equal(displayName({ firstName: "Léa", lastName: "", email: "l@x.be" }), "Léa");
assert.equal(displayName({ firstName: "", lastName: "", email: "l@x.be" }), "l@x.be");

// toDateTimeLocal fills the input parseCreatedAt reads back (minutes kept, seconds dropped).
const d = new Date(2023, 6, 9, 8, 5, 42);
assert.equal(toDateTimeLocal(d), "2023-07-09T08:05");
const back = parseCreatedAt(toDateTimeLocal(d), now);
assert.ok("value" in back && back.value.getTime() === new Date(2023, 6, 9, 8, 5).getTime());

console.log("people: ok");
