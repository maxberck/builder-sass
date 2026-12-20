// Run: npx tsx --conditions=react-server --env-file=.env scripts/atelier.test.ts  (real database, temporary rows; fake Storage, no e-mail)
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import { tmpdir } from "node:os";
import { join } from "node:path";
import type { Mail } from "../src/lib/mail";
import { stripJpegMetadata } from "../src/lib/media";
import type { OrderStorage } from "../src/lib/order-storage";
import { prisma } from "../src/lib/prisma";
import { run as cli, upright } from "./atelier";

const id = randomUUID().slice(0, 8);
const root = mkdtempSync(join(tmpdir(), "atelier-"));
const PNG = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR4nGP4z8DwHwAFAAH/q842iQAAAABJRU5ErkJggg==", "base64");
const userIds: string[] = [];

const sips = (...args: string[]) => execFileSync("sips", args, { stdio: "pipe" }).toString();

/** 64×32 JPEG, quarters red / green / blue / white (reading order), carrying an EXIF orientation. */
function quarters(orientation: number): string {
  const W = 64, H = 32, bmp = Buffer.alloc(54 + W * H * 3);
  bmp.write("BM");
  bmp.writeUInt32LE(bmp.length, 2); bmp.writeUInt32LE(54, 10); bmp.writeUInt32LE(40, 14);
  bmp.writeInt32LE(W, 18); bmp.writeInt32LE(H, 22); bmp.writeUInt16LE(1, 26); bmp.writeUInt16LE(24, 28);
  const BGR = [[0, 0, 255], [0, 255, 0], [255, 0, 0], [255, 255, 255]];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) Buffer.from(BGR[(y >= H / 2 ? 2 : 0) + (x >= W / 2 ? 1 : 0)]).copy(bmp, 54 + ((H - 1 - y) * W + x) * 3);
  const src = join(root, "q.bmp"), jpg = join(root, `q${orientation}.jpg`);
  writeFileSync(src, bmp);
  sips("-s", "format", "jpeg", src, "--out", jpg);
  const tiff = Buffer.from([0x4d, 0x4d, 0, 42, 0, 0, 0, 8, 0, 1, 1, 0x12, 0, 3, 0, 0, 0, 1, 0, orientation, 0, 0, 0, 0, 0, 0]);
  const exif = Buffer.concat([Buffer.from("Exif\0\0", "latin1"), tiff]);
  const bytes = readFileSync(jpg);
  writeFileSync(jpg, Buffer.concat([bytes.subarray(0, 2), Buffer.from([0xff, 0xe1, 0, exif.length + 2]), exif, bytes.subarray(2)]));
  return jpg;
}
/** Colours of the top-left and top-right quarters, and whether the picture is a portrait. */
function seen(path: string) {
  writeFileSync(join(root, "bare.jpg"), stripJpegMetadata(readFileSync(path))!); // as published: no orientation tag left
  sips("-s", "format", "bmp", join(root, "bare.jpg"), "--out", join(root, "seen.bmp"));
  const b = readFileSync(join(root, "seen.bmp"));
  const w = b.readInt32LE(18), h = b.readInt32LE(22), bytes = b.readUInt16LE(28) / 8, stride = Math.ceil((w * bytes) / 4) * 4;
  const at = (x: number, y: number) => {
    const o = b.readUInt32LE(10) + (h > 0 ? h - 1 - y : y) * stride + x * bytes;
    const [blue, green, red] = [b[o] > 128, b[o + 1] > 128, b[o + 2] > 128];
    return red && green && blue ? "W" : red ? "R" : green ? "G" : "B";
  };
  const H = Math.abs(h);
  return `${at(w >> 2, H >> 2)}${at(w - (w >> 2), H >> 2)}${H > w ? " portrait" : ""}`;
}

async function main() {
  const server = createServer((req, res) => (req.url!.includes("absent") ? res.writeHead(404).end() : res.end(PNG))).listen(0);
  await new Promise((r) => server.once("listening", r));
  const origin = `http://localhost:${(server.address() as AddressInfo).port}`;
  const storage = { signDownload: async (path: string) => `${origin}/${path}` } as unknown as OrderStorage;
  const sent: Mail[] = [];
  const send = async (m: Mail) => { sent.push(m); return true; };
  const settings = { NEXT_PUBLIC_APP_DOMAIN: "localhost:3100" } as unknown as NodeJS.ProcessEnv;
  const call = async (args: string[], opts: object = {}) => {
    const lines: string[] = [];
    const code = await cli(args, { root, storage, send, env: settings, out: (l: string) => void lines.push(l), ...opts });
    return { code, text: lines.join("\n") };
  };
  const ok = async (...args: string[]) => { const r = await call(args); assert.equal(r.code, 0, `${args.join(" ")}: ${r.text}`); return r.text; };
  const ko = async (re: RegExp, ...args: string[]) => { const r = await call(args); assert.equal(r.code, 1, `${args.join(" ")} must fail: ${r.text}`); assert.match(r.text, re); return r.text; };

  try {
    const u = await prisma.user.create({ data: { email: `secret-${id}@test.invalid`, passwordHash: "x", role: "CLIENT", firstName: "Prénomsecret", lastName: "Nomsecret", phone: "0470112233", restaurantName: `Chez ${id}` } });
    userIds.push(u.id);
    const file = (name: string, n: string, mime = "image/png") => ({ path: `${u.id}/up/${n}`, name, size: PNG.length, mime });
    const order = await prisma.order.create({ data: { userId: u.id, demoId: "demo-resto-kuro", cuisine: "Belge", clientele: "Familles", notes: "Fermé le lundi", files: [file("../../façade.png", "a.png"), file("perdu.png", "absent.png")] } });
    const dir = join(root, order.id);

    await ko(/commandes[\s\S]*voir[\s\S]*livrer/, "inconnue");
    await ko(/voir <commande>/, "voir");
    await ko(/Commande introuvable/, "voir", "missing");
    assert.ok(!existsSync(join(root, "missing")), "no folder for an unknown order");
    assert.match(await ok("commandes"), new RegExp(`${order.id}.*Chez ${id}.*Reçue`));

    // voir: the order without the person, files under generated names, a lost file reported
    const brief = await ok("voir", order.id);
    for (const part of [`Chez ${id}`, "Belge", "Familles", "Fermé le lundi", "fichier-1.png"]) assert.ok(brief.includes(part), part);
    for (const secret of [u.email, "Prénomsecret", "Nomsecret", "0470112233"]) assert.ok(!brief.includes(secret) && !readFileSync(join(dir, "commande.md"), "utf8").includes(secret), `${secret} stays out`);
    assert.deepEqual(readdirSync(join(dir, "fichiers")), ["fichier-1.png"]);
    assert.deepEqual(readFileSync(join(dir, "fichiers/fichier-1.png")), PNG);
    assert.match(brief, /fichier-2.*non téléchargé/);

    const models = await ok("modeles");
    assert.match(models, /demo-resto-kuro.*Japonais/);
    assert.equal(models.split("\n").filter((l) => l.includes("demo-resto-")).length, await prisma.site.count({ where: { isTemplate: true, id: { startsWith: "demo-resto-" } } }), "one line per template");

    // creer, lire, ecrire
    await ko(/aucun site/, "lire", order.id);
    await ok("creer", order.id, "demo-resto-kuro");
    await ok("lire", order.id);
    const home = join(dir, "pages/_accueil.json");
    const page = JSON.parse(readFileSync(home, "utf8"));
    page.root.props.title = `Accueil ${id}`;
    const edited = JSON.stringify(page);
    writeFileSync(home, edited);
    // reading again keeps the unsaved edit aside
    await ok("lire", order.id);
    const backups = () => readdirSync(join(dir, "sauvegardes"), { recursive: true }).map(String).filter((f) => f.endsWith(".json"));
    assert.ok(backups().some((f) => readFileSync(join(dir, "sauvegardes", f), "utf8") === edited), "unsaved edit kept");
    assert.notEqual(readFileSync(home, "utf8"), edited);
    writeFileSync(home, edited);
    const before = backups().length;
    await ok("ecrire", order.id, "/");
    assert.equal(backups().length, before + 1, "previous version kept");
    const siteId = (await prisma.order.findUniqueOrThrow({ where: { id: order.id } })).siteId!;
    const stored = () => prisma.page.findUniqueOrThrow({ where: { siteId_slug: { siteId, slug: "/" } } });
    assert.equal((await stored()).title, `Accueil ${id}`);
    await ok("ecrire", order.id, "/"); // the hash followed the write
    // changed in the editor meanwhile: refused, and the local file stays
    await prisma.page.update({ where: { siteId_slug: { siteId, slug: "/" } }, data: { puckData: { ...page, root: { props: { title: "Éditeur" } } } } });
    await ko(/a changé/, "ecrire", order.id, "/");
    assert.equal(readFileSync(home, "utf8"), edited);
    await ok("lire", order.id);
    writeFileSync(home, "{ pas du JSON");
    await ko(/JSON/, "ecrire", order.id, "/");
    await ok("lire", order.id);
    // changed in the database after a write (an old editor tab published): our version is kept aside by the next read
    const mineText = readFileSync(home, "utf8").replace("Éditeur", "Terminal");
    writeFileSync(home, mineText);
    await ok("ecrire", order.id, "/");
    await prisma.page.update({ where: { siteId_slug: { siteId, slug: "/" } }, data: { puckData: page } });
    await ok("lire", order.id);
    const kept = (text: string) => backups().some((f) => readFileSync(join(dir, "sauvegardes", f), "utf8") === text);
    assert.ok(kept(mineText), "saved round kept");
    const steady = backups().length;
    await ok("lire", order.id);
    assert.equal(backups().length, steady, "nothing to keep when nothing changed");
    // a draft never saved survives a page of the same address created in the editor, and a plain read
    const draft = join(dir, "pages/brunch.json"), draftText = JSON.stringify({ ...page, root: { props: { title: "Brunch" } } });
    writeFileSync(draft, draftText);
    await ok("lire", order.id);
    assert.equal(readFileSync(draft, "utf8"), draftText, "draft left in place");
    await prisma.page.create({ data: { siteId, slug: "/brunch", title: "Brunch", puckData: page } });
    await ko(/a changé/, "ecrire", order.id, "/brunch");
    await ok("lire", order.id);
    assert.ok(kept(draftText), "draft kept aside");
    await ok("retirer", order.id, "/brunch");
    // a new page, then removed
    await ko(/n'existe pas/, "ecrire", order.id, "/traiteur");
    writeFileSync(join(dir, "pages/traiteur.json"), readFileSync(home));
    await ok("ecrire", order.id, "/traiteur");
    await ok("retirer", order.id, "/traiteur");
    assert.ok(!existsSync(join(dir, "pages/traiteur.json")));
    await ko(/accueil/, "retirer", order.id, "/");

    // photo: from the order's files, served by the app
    const photo = await ok("photo", order.id, "fichier-1.png");
    const media = photo.match(/\/api\/media\/([\w-]+)\.png/);
    assert.ok(media, photo);
    assert.equal((await prisma.media.findUniqueOrThrow({ where: { id: media[1] } })).siteId, siteId);
    await ko(/introuvable/, "photo", order.id, "absente.png");
    if (process.platform === "darwin") {
      // EXIF rotation goes into the pixels: the upload drops the tag, and the photo would be published sideways
      const expected = ["RG", "GR", "WB", "BW", "RB portrait", "BR portrait", "WG portrait", "GW portrait"];
      for (const [i, want] of expected.entries()) assert.equal(seen(upright(quarters(i + 1), root)), want, `orientation ${i + 1}`);
      const turned = (await ok("photo", order.id, quarters(6))).match(/media\/([\w-]+)\.jpg/)!;
      writeFileSync(join(root, "stored.jpg"), (await prisma.media.findUniqueOrThrow({ where: { id: turned[1] } })).bytes);
      assert.equal(seen(join(root, "stored.jpg")), "BR portrait", "stored upright");
      assert.match(sips("-g", "pixelWidth", join(root, "stored.jpg")), /pixelWidth: 32\b/, "a small photo is not enlarged");
      // an iPhone photo becomes a JPEG
      writeFileSync(join(root, "source.png"), PNG);
      execFileSync("sips", ["-s", "format", "heic", "-z", "64", "64", join(root, "source.png"), "--out", join(root, "photo.heic")], { stdio: "pipe" });
      assert.match(await ok("photo", order.id, join(root, "photo.heic")), /\/api\/media\/[\w-]+\.jpg/);
    }

    // apercu: nothing leaves without --envoyer, nor from a local address
    const preview = await ok("apercu", order.id);
    assert.match(preview, /http:\/\/localhost:3100\/preview\/[\w-]{43}/);
    assert.ok(!preview.includes(u.email), "the address is not shown");
    await ko(/domaine public/, "apercu", order.id, "--envoyer");
    await ko(/Usage/, "apercu", order.id, "--envoie");
    assert.equal(sent.length, 0);
    const online = { env: { NEXT_PUBLIC_APP_DOMAIN: "app.example.be", RESEND_API_KEY: "re_x", MAIL_FROM: "a@example.be", MAIL_REPLY_TO: "b@example.be" } };
    const failed = await call(["apercu", order.id, "--envoyer"], { ...online, send: async () => false });
    assert.ok(failed.code === 1 && /pas parti/.test(failed.text) && !/envoyé au client/.test(failed.text), failed.text);
    const done = await call(["apercu", order.id, "--envoyer"], online);
    assert.ok(done.code === 0 && /envoyé au client/.test(done.text), done.text);
    assert.deepEqual(sent.map((m) => m.to), [u.email]);

    // purged files: the answers stay readable
    await prisma.order.update({ where: { id: order.id }, data: { filesPurgedAt: new Date() } });
    assert.match(await ok("voir", order.id), /Belge[\s\S]*supprimés/);

    // livrer: the client's site, the local folder gone; a failed delivery keeps it
    await prisma.order.update({ where: { id: order.id }, data: { status: "CANCELLED" } });
    await ko(/pas en préparation/, "livrer", order.id);
    assert.ok(existsSync(dir));
    await prisma.order.update({ where: { id: order.id }, data: { status: "IN_PROGRESS" } });
    // unsaved work is never delivered without a word, nor erased
    const saved = readFileSync(home, "utf8");
    writeFileSync(home, saved.replace("{", "{ "));
    await ko(/_accueil\.json/, "livrer", order.id);
    writeFileSync(home, saved);
    writeFileSync(join(dir, "pages/oubli.json"), saved);
    await ko(/oubli\.json/, "livrer", order.id);
    assert.equal((await prisma.site.findUniqueOrThrow({ where: { id: siteId } })).ownerId, null);
    rmSync(join(dir, "pages/oubli.json"));
    await ok("livrer", order.id);
    assert.ok(!existsSync(dir), "client files removed from this computer");
    assert.equal((await prisma.site.findUniqueOrThrow({ where: { id: siteId } })).ownerId, u.id);
  } finally {
    server.close();
    const linked = await prisma.order.findMany({ where: { userId: { in: userIds } }, select: { siteId: true } });
    const siteIds = linked.flatMap((o) => o.siteId ?? []);
    await prisma.media.deleteMany({ where: { siteId: { in: siteIds } } });
    await prisma.site.deleteMany({ where: { id: { in: siteIds } } });
    await prisma.user.deleteMany({ where: { id: { in: userIds } } });
    await prisma.$disconnect();
    rmSync(root, { recursive: true, force: true });
  }
  console.log("atelier script: ok");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
