// Run: npx tsx prisma/restaurants/restaurants.test.ts            (structure only)
//      CHECK_IMAGES=1 npx tsx prisma/restaurants/restaurants.test.ts   (+ HEAD every image URL, needs network)
import assert from "node:assert/strict";
import { puckConfig } from "../../src/config/puck.config";
import { THEMES } from "../../src/components/puck-blocks/themes";
import { RESTAURANTS } from "./index";

assert.equal(RESTAURANTS.length, 5);
assert.equal(new Set(RESTAURANTS.map((r) => r.id)).size, 5, "unique site ids");
assert.equal(new Set(RESTAURANTS.map((r) => r.domain)).size, 5, "unique domains");
assert.equal(new Set(RESTAURANTS.map((r) => r.theme)).size, 5, "one distinct theme per restaurant");

const images = new Set<string>();
const collect = (v: unknown): void => {
  if (typeof v === "string" && v.includes("images.unsplash.com")) images.add(v);
  else if (Array.isArray(v)) v.forEach(collect);
  else if (v && typeof v === "object") Object.values(v).forEach(collect);
};

for (const r of RESTAURANTS) {
  assert.match(r.domain, /^[a-z0-9-]+\.localhost$/, `${r.domain}: *.localhost resolves locally with no hosts file`);
  assert.ok(r.theme in THEMES, `${r.name}: known theme`);
  assert.deepEqual(r.pages.map((p) => p.slug), ["/", "/carte", "/histoire", "/contact"], `${r.name}: the 4 pages`);

  const layouts = new Set<string>();
  for (const p of r.pages) {
    const types = p.content.map((b) => b.type);
    assert.equal(types[0], "Navbar", `${r.name} ${p.slug}: starts with Navbar`);
    assert.equal(types.at(-1), "Footer", `${r.name} ${p.slug}: ends with Footer`);
    for (const t of types) assert.ok(t in puckConfig.components, `${r.name} ${p.slug}: unknown block ${t}`);
    assert.equal(new Set(p.content.map((b) => b.props.id)).size, p.content.length, `${r.name} ${p.slug}: unique block ids`);
    assert.ok(p.title && p.description, `${r.name} ${p.slug}: SEO title + description`);
    for (const b of p.content) {
      // "featured" = first image spans 2 of 3 columns: 2, 5, 8… images fill every row with no orphan.
      if (b.type === "Gallery" && b.props.layout === "featured") assert.equal((b.props.images.length - 2) % 3, 0, `${r.name} ${p.slug}: featured gallery leaves a gap`);
    }
    layouts.add(types.join(">"));
    collect(p.content);
  }
  assert.equal(layouts.size, 4, `${r.name}: every page has its own composition`);
  assert.ok(r.pages[3].content.some((b) => b.type === "ContactForm"), `${r.name}: /contact has the ContactForm`);
  assert.ok(r.pages[3].content.some((b) => b.type === "HoursAndAddress"), `${r.name}: /contact has hours + address`);
  assert.ok(r.pages[1].content.some((b) => b.type === "Menu"), `${r.name}: /carte has a Menu`);
}

// Home pages must not share the same block sequence either (distinct rhythm per restaurant).
assert.equal(new Set(RESTAURANTS.map((r) => r.pages[0].content.map((b) => b.type).join(">"))).size, 5, "5 distinct home compositions");

for (const url of images) assert.match(url, /^https:\/\/images\.unsplash\.com\/photo-[\w-]+\?/, url);

void (async () => {
  if (process.env.CHECK_IMAGES) {
    const bad = (
      await Promise.all([...images].map(async (u) => ((await fetch(u, { method: "HEAD" })).ok ? null : u)))
    ).filter(Boolean);
    assert.deepEqual(bad, [], "every image URL answers 200");
    console.log(`${images.size} images ok`);
  }
  console.log("restaurants ok");
})();
