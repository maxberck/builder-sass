// Run: npx tsx --conditions=react-server --env-file=.env "src/app/editor/[siteId]/pages.test.ts"  (hits the real database, temporary sites)
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import type { Data } from "@measured/puck";
import { prisma } from "@/lib/prisma";
import { allowedStyles } from "@/lib/style-access";
import { DEFAULT_STYLE_KEYS, FEATURED_STYLE_KEYS } from "@/lib/featured-styles";
import { styleKeys } from "@/lib/style-keys";
import { cloneSite } from "@/lib/site-admin";
import { isFeaturedDemo } from "@/lib/demo";
import { RESTAURANTS } from "../../../../prisma/restaurants";
import type { DemoPage, RestaurantSeed } from "../../../../prisma/restaurants/kit";

// A seed page as prisma/seed-restaurants.ts stores it.
const seedPage = (r: RestaurantSeed, p: DemoPage) =>
  ({ root: { props: { title: p.title, description: p.description, theme: r.theme, motion: r.motion, ornaments: "none" } }, content: p.content }) as unknown as Data;
import { loadEditorPage, restoreDelivered, savePage } from "./pages";
import { BLANK_PAGE } from "./slug";

const data = (heading: string): Data => ({
  root: { props: { title: heading, theme: "izakaya" } as { title: string } },
  content: [
    { type: "Navbar", props: { id: `${heading}-nav`, brand: heading } },
    { type: "Footer", props: { id: `${heading}-foot`, brand: heading } },
  ],
});
const rows = (siteId: string) => prisma.page.findMany({ where: { siteId }, orderBy: { slug: "asc" } });
const create = (name: string, slugs: string[], domain?: string) =>
  prisma.site.create({
    data: {
      name,
      domains: domain ? { create: { domain } } : undefined,
      pages: { create: slugs.map((slug) => ({ slug, title: slug, published: true, puckData: JSON.parse(JSON.stringify(data(slug))) })) },
    },
  });

async function main() {
  const domain = `tmp-${randomUUID()}.test`;
  const site = await create("tmp pages", ["/histoire", "/", "/contact", "/carte"], domain);
  const other = await create("tmp pages (other tenant)", ["/", "/carte"]);
  try {
    // Loading: each slug gets its own tree, plus the list of all the site's pages.
    for (const slug of ["/", "/carte", "/contact", "/histoire"]) {
      const p = await loadEditorPage(site.id, slug);
      assert.deepEqual(p?.stored?.content, data(slug).content, `${slug}: own content`);
      assert.deepEqual(p?.slugs, ["/", "/carte", "/contact", "/histoire"]);
      assert.equal(p?.siteName, "tmp pages");
    }
    const fresh = await loadEditorPage(site.id, "/vins");
    assert.equal(fresh?.stored, undefined, "page not saved yet: no data");
    assert.equal(fresh?.homeRoot?.theme, "izakaya", "new pages inherit the home theme");
    assert.equal(await loadEditorPage("missing", "/"), null);

    // Saving: only the target page changes, on this site only.
    const before = await rows(site.id);
    const otherBefore = JSON.stringify(await rows(other.id));
    const edited = data("/carte");
    edited.content[0].props.brand = "Nouvelle carte";
    assert.deepEqual(await savePage(site.id, "/carte", edited), [domain], "returns the domains to refresh");
    const after = await rows(site.id);
    assert.deepEqual(after.filter((p) => p.slug !== "/carte"), before.filter((p) => p.slug !== "/carte"), "other pages untouched");
    const carte = after.find((p) => p.slug === "/carte")!;
    assert.equal(carte.id, before.find((p) => p.slug === "/carte")!.id, "updated in place");
    assert.deepEqual(carte.puckData, JSON.parse(JSON.stringify(edited)));
    assert.equal(JSON.stringify(await rows(other.id)), otherBefore, "same slug on another site untouched");

    // Two pages saved at the same time both land.
    const home = data("/");
    home.content[0].props.brand = "Accueil 2";
    const contact = data("/contact");
    contact.content[0].props.brand = "Contact 2";
    await Promise.all([savePage(site.id, "/", home), savePage(site.id, "/contact", contact)]);
    assert.deepEqual((await loadEditorPage(site.id, "/"))?.stored?.content, home.content);
    assert.deepEqual((await loadEditorPage(site.id, "/contact"))?.stored?.content, contact.content);
    assert.deepEqual((await loadEditorPage(site.id, "/carte"))?.stored?.content, edited.content);

    // Refused: another page's blocks on this slug, bad slugs, hostile links. Nothing is written.
    const snap = JSON.stringify(await rows(site.id));
    await assert.rejects(savePage(site.id, "/histoire", home), /verrouillée/, "a page's tree can't overwrite another page");
    for (const slug of ["", "carte", "/Carte", "/carte/", "//x", "/a b"]) await assert.rejects(savePage(site.id, slug, home), /Invalid page/, `slug ${JSON.stringify(slug)}`);
    await assert.rejects(savePage(site.id, "/carte", { ...edited, root: { props: { title: "javascript:alert(1)" } } }), /Lien non autorisé/);
    await assert.rejects(savePage("missing", "/", home), /Site not found/);
    const band = data("/");
    band.content.splice(1, 0, { type: "Prose", props: { id: "inj" } } as never);
    await assert.rejects(savePage(site.id, "/", band), /racine/, "leaf at root");
    assert.equal(JSON.stringify(await rows(site.id)), snap, "nothing written");
    const injected = data("/");
    injected.content.splice(1, 0, { type: "Band", props: { id: "inj-band", content: [{ type: "Grid", props: { id: "inj-grid", items: [{ type: "Prose", props: { id: "inj-prose" } }] } }] } } as never);
    await assert.rejects(savePage(site.id, "/", injected), /verrouillée/, "a Band with a Grid and a Prose can't be added");
    assert.equal(JSON.stringify(await rows(site.id)), snap, "nothing written");

    // A page that doesn't exist yet starts from the locked blank page, then is listed like the others.
    await assert.rejects(savePage(site.id, "/vins", home), /verrouillée/);
    await savePage(site.id, "/vins", { root: { props: { title: "Vins" } }, content: BLANK_PAGE });
    assert.deepEqual((await loadEditorPage(site.id, "/vins"))?.slugs, ["/", "/carte", "/contact", "/histoire", "/vins"]);

    // Delivered version: nothing to restore before an admin write; an admin publish records it, a client publish keeps it.
    assert.equal(await restoreDelivered(site.id, "/carte"), null, "no delivered version yet");
    assert.equal((await loadEditorPage(site.id, "/carte"))?.restorable, false);
    await savePage(site.id, "/carte", edited, true);
    assert.equal((await loadEditorPage(site.id, "/carte"))?.restorable, false, "live = delivered");
    const mine = data("/carte");
    mine.content[0].props.brand = "Version du client";
    await savePage(site.id, "/carte", mine);
    assert.equal((await loadEditorPage(site.id, "/carte"))?.restorable, true);
    const untouched = JSON.stringify((await rows(site.id)).filter((p) => p.slug !== "/carte"));
    assert.deepEqual(await restoreDelivered(site.id, "/carte"), [domain], "returns the domains to refresh");
    assert.deepEqual((await loadEditorPage(site.id, "/carte"))?.stored?.content, edited.content, "back to the delivered version");
    assert.equal(JSON.stringify((await rows(site.id)).filter((p) => p.slug !== "/carte")), untouched, "other pages untouched");
    // Client styles: the delivered page passes as is; a style no demo or page carries is refused until granted (to all, not to another client).
    const mk = (tag: string) => prisma.user.create({ data: { email: `tmp-${tag}-${randomUUID()}@test.local`, passwordHash: "x" } });
    const [me, you] = [await mk("a"), await mk("b")];
    try {
      const allowed = () => allowedStyles(site.id, me.id);
      const live = JSON.parse(JSON.stringify(data("/carte")));
      await prisma.page.update({ where: { siteId_slug: { siteId: site.id, slug: "/carte" } }, data: { puckData: live, delivered: live } });
      await savePage(site.id, "/carte", data("/carte"), false, await allowed());
      const styled = (v: string) => {
        const d = data("/carte");
        (d.content[0].props as Record<string, unknown>).variant = v;
        return d;
      };
      await assert.rejects(savePage(site.id, "/carte", styled("zz-new"), false, await allowed()), /Ce style n'est pas disponible/);
      await prisma.styleGrant.create({ data: { userId: you.id, key: "Navbar.variant.zz-new" } });
      await assert.rejects(savePage(site.id, "/carte", styled("zz-new"), false, await allowed()), /Ce style/, "another client's grant does not count");
      await prisma.styleGrant.create({ data: { userId: null, key: "Navbar.variant.zz-new" } });
      await savePage(site.id, "/carte", styled("zz-new"), false, await allowed());
      await savePage(site.id, "/carte", styled("zz-admin")); // no `allowed` (admin): no gate

      // A forbidden style inside a slot (Band > Grid > Prose) is refused too.
      const slotted = (variant?: string) => {
        const d = data("/histoire");
        d.content.splice(1, 0, { type: "Band", props: { id: "s-band", content: [{ type: "Grid", props: { id: "s-grid", items: [{ type: "Prose", props: { id: "s-prose", ...(variant && { variant }) } }] } }] } } as never);
        return d;
      };
      await prisma.page.update({ where: { siteId_slug: { siteId: site.id, slug: "/histoire" } }, data: { puckData: JSON.parse(JSON.stringify(slotted())) } });
      await savePage(site.id, "/histoire", slotted(), false, await allowed());
      await assert.rejects(savePage(site.id, "/histoire", slotted("zz-slot"), false, await allowed()), /Ce style n'est pas disponible/, "style inside a slot");

      // A block's default written explicitly is accepted even when no featured demo uses it; a non-default value of that field is not.
      const dflt = [...DEFAULT_STYLE_KEYS].find((k) => !FEATURED_STYLE_KEYS.has(k))!;
      assert.ok(dflt, "a default no featured demo uses");
      const [dType, dProp, dValue] = dflt.split(".");
      const withBlock = (v: string) => {
        const d = data("/carte");
        d.content.push({ type: dType, props: { id: "s-default", ...(v && { [dProp]: v }) } } as never);
        return d;
      };
      await prisma.page.update({ where: { siteId_slug: { siteId: site.id, slug: "/carte" } }, data: { puckData: JSON.parse(JSON.stringify(withBlock(""))) } }); // same structure stored, prop unset so the stored page does not allow it
      await savePage(site.id, "/carte", withBlock(dValue), false, await allowed());
      await assert.rejects(savePage(site.id, "/carte", withBlock("zz-not-default"), false, await allowed()), /Ce style n'est pas disponible/);

      // A real clone of a demo outside the 5 featured ones is saved as delivered.
      const demo = RESTAURANTS.find((r) => !isFeaturedDemo(r.id) && r.pages.some((p) => [...styleKeys(seedPage(r, p))].some((k) => !FEATURED_STYLE_KEYS.has(k))))!;
      assert.ok(demo, "a non-featured demo with styles outside the featured set");
      const source = await prisma.site.create({
        data: { name: "tmp demo source", pages: { create: demo.pages.map((p) => ({ slug: p.slug, title: p.title, published: true, puckData: JSON.parse(JSON.stringify(seedPage(demo, p))) })) } },
      });
      const cloned = await cloneSite(source.id, "tmp demo clone", { kind: "existing", userId: me.id });
      assert.ok(cloned.ok);
      try {
        const ok = cloned.ok ? cloned.siteId : "";
        const allowedClone = await allowedStyles(ok, me.id);
        for (const p of await prisma.page.findMany({ where: { siteId: ok } })) await savePage(ok, p.slug, p.puckData as unknown as Data, false, allowedClone);
        const foreign = (await prisma.page.findMany({ where: { siteId: ok } })).flatMap((p) => [...styleKeys(p.puckData as unknown as Data)]);
        assert.ok(foreign.some((k) => !FEATURED_STYLE_KEYS.has(k)), "the clone really carries non-featured styles");
      } finally {
        await prisma.site.deleteMany({ where: { id: { in: [source.id, cloned.ok ? cloned.siteId : ""] } } });
      }
    } finally {
      await prisma.styleGrant.deleteMany({ where: { key: "Navbar.variant.zz-new" } });
      await prisma.user.deleteMany({ where: { id: { in: [me.id, you.id] } } });
    }
    console.log("editor pages ok");
  } finally {
    await prisma.site.deleteMany({ where: { id: { in: [site.id, other.id] } } });
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
