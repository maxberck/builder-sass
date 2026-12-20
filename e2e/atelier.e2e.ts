// Run (app on :3100 first): npx tsx --conditions=react-server --env-file=.env e2e/atelier.e2e.ts      (SHOTS=<folder> saves screenshots)
// Workshop journey (project D) in a real browser: received order → badge in the admin → `creer` (badge gone, client sees nothing) →
// `lire` / `ecrire` → preview open without an account → `livrer` → site on the client's dashboard, preview link dead.
// The order form itself is order.e2e.ts; files and e-mail are scripts/atelier.test.ts. No e-mail. Synthetic rows are deleted (finally).
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { chromium } from "playwright";
import { encodeSession, SESSION_COOKIE } from "../src/lib/auth";
import { prisma } from "../src/lib/prisma";
import { run as cli } from "../scripts/atelier";
import { enrolledAdmin } from "./mfa-fixture";

const BASE = process.env.E2E_BASE ?? "http://localhost:3100";
const SIZES = [[390, 844], [844, 390], [768, 1024], [1440, 900]] as const;
const id = randomUUID().slice(0, 8);
const RESTO = `Comptoir ${id}`;
const root = mkdtempSync(join(tmpdir(), "atelier-"));
const step = (s: string) => console.log(`  ✓ ${s}`);

async function atelier(...args: string[]) {
  const lines: string[] = [];
  const code = await cli(args, { root, send: async () => assert.fail("no e-mail here"), env: { ...process.env, NEXT_PUBLIC_APP_DOMAIN: new URL(BASE).host }, out: (l) => void lines.push(l) });
  assert.equal(code, 0, `${args.join(" ")}: ${lines.join("\n")}`);
  return lines.join("\n");
}

async function main() {
  const admin = await prisma.user.create({ data: enrolledAdmin(`e2e-${id}-admin@example.test`).data });
  const client = await prisma.user.create({ data: { email: `e2e-${id}-client@example.test`, passwordHash: "x", role: "CLIENT", mustChangePassword: false, restaurantName: RESTO } });
  const order = await prisma.order.create({ data: { userId: client.id, cuisine: "Belge", clientele: "Familles" } });
  const browser = await chromium.launch();
  try {
    const as = async (u: typeof admin) => {
      const ctx = await browser.newContext();
      await ctx.addCookies([{ name: SESSION_COOKIE, value: encodeSession({ uid: u.id, role: u.role as "ADMIN" | "CLIENT", mcp: false, sv: u.sessionVersion }), url: BASE }]);
      return ctx.newPage();
    };
    const back = await as(admin), mine = await as(client);
    const badge = async () => Number((await back.locator("[data-badge]").allInnerTexts())[0] ?? 0);

    for (const [width, height] of SIZES) {
      await back.setViewportSize({ width, height });
      await back.goto(`${BASE}/admin/clients`, { timeout: 120_000 });
      await back.getByRole("link", { name: /^clients, \d+ commandes? reçues?$/ }).waitFor();
      assert.ok(await back.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${width}x${height}: no horizontal scroll`);
      if (process.env.SHOTS) await back.screenshot({ path: join(process.env.SHOTS, `atelier-${width}x${height}.png`) });
    }
    const received = await badge();
    step(`badge at 4 sizes (${received})`);

    await atelier("creer", order.id, "demo-resto-kuro");
    const { siteId } = await prisma.order.findUniqueOrThrow({ where: { id: order.id } });
    await back.goto(`${BASE}/admin/clients/${client.id}`);
    assert.equal(await back.getByRole("link", { name: "Ouvrir le site" }).getAttribute("href"), `/editor/${siteId}`);
    assert.equal(await back.getByRole("button", { name: "Marquer livrée" }).isDisabled(), true, "not the client's site yet");
    assert.equal(await badge(), received - 1, "an order in preparation leaves the badge");
    await mine.goto(`${BASE}/dashboard`);
    await mine.locator("h1").waitFor();
    await mine.getByRole("heading", { name: /Site d.essai/ }).waitFor();
    assert.equal(await mine.locator(`a[href^="/editor/${siteId}"]`).count(), 0, "the client does not see the site being built");
    assert.equal((await mine.request.get(`${BASE}/editor/${siteId}`)).status(), 404);
    step("site created, hidden from the client");

    await atelier("lire", order.id);
    const file = join(root, order.id, "pages/_accueil.json");
    const page = JSON.parse(readFileSync(file, "utf8")) as { content: { type: string; props: Record<string, unknown> }[] };
    page.content.find((b) => b.type === "Navbar")!.props.brand = RESTO;
    writeFileSync(file, JSON.stringify(page));
    await atelier("ecrire", order.id, "/");
    const url = (await atelier("apercu", order.id)).match(/https?:\/\/\S+\/preview\/[\w-]{43}/)![0].replace(/^https/, "http");
    const visitor = await (await browser.newContext()).newPage();
    await visitor.goto(url);
    assert.ok((await visitor.locator("header, nav").first().innerText()).toLowerCase().includes(RESTO.toLowerCase()), "the preview shows the client's name");
    step("page written, preview open without an account");

    await atelier("livrer", order.id);
    await mine.goto(`${BASE}/dashboard`);
    await mine.locator(`a[href^="/editor/${siteId}"]`).first().waitFor();
    assert.equal(await mine.getByRole("heading", { name: /Site d.essai/ }).count(), 0, "trial gone");
    assert.equal((await visitor.goto(url))!.status(), 404, "preview link dead");
    step("delivered: on the client's dashboard");
  } finally {
    await browser.close();
    const { siteId } = await prisma.order.findUniqueOrThrow({ where: { id: order.id } });
    await prisma.site.deleteMany({ where: { OR: [{ ownerId: client.id }, ...(siteId ? [{ id: siteId }] : [])] } });
    await prisma.user.deleteMany({ where: { id: { in: [admin.id, client.id] } } });
    await prisma.$disconnect();
    rmSync(root, { recursive: true, force: true });
  }
  console.log("atelier e2e ok");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
