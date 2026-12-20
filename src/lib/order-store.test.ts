// Run: npx tsx --conditions=react-server --env-file=.env src/lib/order-store.test.ts  (real database, temporary users; Storage is an in-memory fake)
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { prisma } from "@/lib/prisma";
import type { OrderStorage, StoredObject } from "@/lib/order-storage";
import { orderSubmitChecks, orderUploadChecks } from "@/lib/rate-limit";
import { MAX_UPLOAD_OBJECTS, ownsPath, PURGE_DAYS, type OrderFields } from "./orders";
import {
  cronAuthorized, newUploadId, notifyAdmins, openOrder, orderDownloadUrl, orderMail, prepareUpload, purgeOrders, setOrderStatus, submitOrder, uploadedFiles,
} from "./order-store";

const run = randomUUID().slice(0, 8);
const userIds: string[] = [], siteIds: string[] = [];
const H = 3_600_000;

/** Map path → object; `put` simulates the browser PUT to a signed URL. */
function memStorage() {
  const objects = new Map<string, Omit<StoredObject, "path">>();
  const signed: string[] = [];
  const removed: string[] = [];
  const storage: OrderStorage = {
    async signUpload(path) { signed.push(path); return `https://storage.test/upload/${path}?token=t`; },
    async list(prefix) { return [...objects].filter(([p]) => p.startsWith(prefix)).map(([path, o]) => ({ path, ...o })); },
    async remove(paths) { for (const p of paths) { objects.delete(p); removed.push(p); } },
    async signDownload(path, filename, expiresIn) { return `https://storage.test/dl/${path}?download=${encodeURIComponent(filename)}&e=${expiresIn}`; },
  };
  const put = (path: string, size = 1000, mime = "image/png", createdAt = new Date()) => objects.set(path, { size, mime, createdAt });
  return { storage, objects, signed, removed, put };
}

async function user(role: "ADMIN" | "CLIENT", restaurantName = "") {
  const u = await prisma.user.create({ data: { email: `e2e-${run}-${userIds.length}@test.invalid`, passwordHash: "x", role, restaurantName } });
  userIds.push(u.id);
  return u;
}
const fields: OrderFields = { cuisine: "Japonaise", clientele: "Bureaux", ambiance: "", styleWish: "", notes: "" };
const png = { name: "menu.png", size: 1000, type: "image/png" };

async function main() {
  const s = memStorage();
  const admin = await user("ADMIN"), client = await user("CLIENT", "Chez Kuro"), other = await user("CLIENT");
  const up = newUploadId();
  assert.match(up, /^[A-Za-z0-9_-]{22}$/);

  // prepareUpload: owned path, bad uploadId, bad type, 11th file
  const prep = await prepareUpload(client.id, up, png, s.storage);
  assert.ok("value" in prep, JSON.stringify(prep));
  assert.ok(ownsPath(prep.value.path, client.id, up));
  assert.ok(prep.value.path.endsWith(".png"));
  assert.match(prep.value.url, /^https:\/\/storage\.test\/upload\//);
  for (const bad of ["", "short", "../../x/aaaaaaaaaaaaaaaa", "a".repeat(21) + "/", "a".repeat(23)])
    assert.ok("error" in (await prepareUpload(client.id, bad, png, s.storage)), `uploadId ${bad}`);
  assert.ok("error" in (await prepareUpload(client.id, up, { ...png, type: "text/html" }, s.storage)));
  // 10 sent, 3 removed in the form (still in Storage until the purge), a new one is allowed; the abuse bound still refuses.
  const full = newUploadId();
  for (let i = 0; i < 10; i++) s.put(`${client.id}/${full}/f${i}.png`);
  assert.ok("value" in (await prepareUpload(client.id, full, png, s.storage)), "removed files don't take a slot");
  for (let i = 10; i < MAX_UPLOAD_OBJECTS; i++) s.put(`${client.id}/${full}/f${i}.png`);
  const signed = s.signed.length;
  const over = await prepareUpload(client.id, full, png, s.storage);
  assert.ok("error" in over && over.error.includes(`${MAX_UPLOAD_OBJECTS} fichiers`), JSON.stringify(over));
  assert.equal(s.signed.length, signed, "nothing signed on refusal");

  // uploadedFiles: own folder only, invalid id → []
  s.put(prep.value.path, 1234, "image/png");
  const p2 = await prepareUpload(client.id, up, { name: "carte.pdf", size: 5, type: "application/pdf" }, s.storage);
  assert.ok("value" in p2);
  s.put(p2.value.path, 4321, "application/pdf");
  assert.deepEqual((await uploadedFiles(client.id, up, s.storage)).map((f) => f.path).sort(), [prep.value.path, p2.value.path].sort());
  assert.deepEqual(await uploadedFiles(client.id, "../x", s.storage), []);

  // submitOrder refusals write nothing
  const count = () => prisma.order.count({ where: { userId: { in: userIds } } });
  const submit = (files: { path: string; name: string }[], uid = client.id, uploadId = up) =>
    submitOrder(uid, { uploadId, demoId: "demo-resto-kuro", fields, files }, s.storage);
  const missing = `${client.id}/${up}/absent.png`;
  let r = await submit([{ path: missing, name: "x.png" }]);
  assert.ok("error" in r && /Un fichier n'est pas arrivé/.test(r.error), JSON.stringify(r));
  const foreign = `${other.id}/${up}/f.png`;
  s.put(foreign);
  r = await submit([{ path: foreign, name: "x.png" }]);
  assert.ok("error" in r, "another uid's path");
  r = await submit(Array.from({ length: 11 }, (_, i) => ({ path: `${client.id}/${full}/f${i}.png`, name: "x" })), client.id, full);
  assert.ok("error" in r && r.field === "files" && /10 fichiers/.test(r.error), "11 kept files, all in Storage: refused at submit");
  r = await submit([{ path: prep.value.path, name: "a" }, { path: prep.value.path, name: "b" }]);
  assert.ok("error" in r, "same path twice");
  r = await submit([], client.id, "bad");
  assert.ok("error" in r, "bad uploadId");
  const html = `${client.id}/${up}/h.png`;
  s.put(html, 10, "text/html");
  r = await submit([{ path: html, name: "h" }]);
  assert.ok("error" in r, "stored mime not allowed");
  const stale = `${client.id}/${up}/old.png`;
  s.put(stale, 10, "image/png", new Date(Date.now() - 23.5 * H));
  r = await submit([{ path: stale, name: "old" }]);
  assert.ok("error" in r, "file close to the orphan purge");
  s.objects.delete(html);
  s.objects.delete(stale);
  assert.equal(await count(), 0, "no row on refusal");

  // concurrency: two submissions at once → exactly one order
  const longName = `../a\\b/c\u0007 ${"é".repeat(200)}.png`;
  const two = [{ path: prep.value.path, name: longName }, { path: p2.value.path, name: "  " }];
  const both = await Promise.all([submit(two), submit(two)]);
  const ok = both.filter((x) => "value" in x), ko = both.filter((x) => "error" in x);
  assert.equal(ok.length, 1, JSON.stringify(both));
  assert.equal(ko.length, 1);
  assert.match((ko[0] as { error: string }).error, /commande déjà en cours/);
  assert.equal(await count(), 1);
  const orderId = (ok[0] as { value: { id: string } }).value.id;
  const order = await prisma.order.findUniqueOrThrow({ where: { id: orderId } });
  const files = order.files as { path: string; name: string; size: number; mime: string }[];
  const first = files.find((f) => f.path === prep.value.path)!;
  assert.equal(first.size, 1234, "size read from Storage");
  assert.equal(first.mime, "image/png");
  assert.ok(!/[/\\\u0007]/.test(first.name) && first.name.length <= 120 && first.name.startsWith("..abc é"), first.name);
  assert.equal(files.find((f) => f.path === p2.value.path)!.name, "fichier");
  assert.equal(files.find((f) => f.path === p2.value.path)!.size, 4321);
  assert.equal(order.demoId, "demo-resto-kuro");
  assert.equal(order.status, "RECEIVED");
  assert.deepEqual(await openOrder(client.id), { id: orderId, demoId: "demo-resto-kuro", status: "RECEIVED", createdAt: order.createdAt });
  assert.equal(await openOrder(other.id), null);

  // the e-mail carries the whole order: every filled field, the contact details, the files; empty fields are left out
  const full1 = orderMail({
    userId: "u1", demoId: "demo-resto-kuro", cuisine: "Belge", clientele: "Familles", ambiance: "Calme\n<script>x</script>", styleWish: "", notes: "Fermé le lundi",
    files: [{ path: "u1/a/b.pdf", name: "carte & vins.pdf", size: 2 * 1024 * 1024, mime: "application/pdf" }],
    user: { email: "lea@test.invalid", firstName: "Léa", lastName: "Dupont", phone: "0470 00 00 00", restaurantName: "Chez Léa" },
  });
  assert.equal(full1.subject, "Nouvelle commande — Chez Léa");
  for (const part of ["Léa Dupont", "lea@test.invalid", "0470 00 00 00", "Belge", "Familles", "Calme", "Fermé le lundi", "carte & vins.pdf", "2,0 Mo", "/admin/clients/u1"])
    assert.ok(full1.text.includes(part), `text has ${part}`);
  assert.ok(!full1.text.includes("Style souhaité"), "empty field left out");
  assert.ok(!full1.text.includes("u1/a/b.pdf") && !full1.html.includes("u1/a/b.pdf"), "no Storage path");
  assert.ok(!full1.html.includes("<script>") && !full1.html.includes("carte & vins"), "client text escaped");
  assert.ok(full1.html.includes("Calme<br>"), "line breaks kept");

  // e-mail: one line per admin, subject with the restaurant name
  const outbox = join(mkdtempSync(join(tmpdir(), "order-")), "outbox.jsonl");
  const saved = { MAIL_OUTBOX: process.env.MAIL_OUTBOX, RESEND_API_KEY: process.env.RESEND_API_KEY };
  process.env.MAIL_OUTBOX = outbox;
  delete process.env.RESEND_API_KEY; // never send a real e-mail from a test
  try {
    await notifyAdmins(orderId);
    const lines = readFileSync(outbox, "utf8").trim().split("\n").map((l) => JSON.parse(l) as { to: string; subject: string; text: string });
    assert.equal(lines.length, await prisma.user.count({ where: { role: "ADMIN" } }));
    const mine = lines.find((l) => l.to === admin.email)!;
    assert.equal(mine.subject, "Nouvelle commande — Chez Kuro");
    assert.ok(mine.text.includes(`/admin/clients/${client.id}`) && mine.text.includes("Japonaise"), mine.text);
    assert.ok(!lines.some((l) => l.to === client.email));
    await notifyAdmins("missing"); // never throws
  } finally {
    Object.assign(process.env, saved);
    if (saved.MAIL_OUTBOX === undefined) delete process.env.MAIL_OUTBOX;
    if (saved.RESEND_API_KEY === undefined) delete process.env.RESEND_API_KEY;
  }

  // restaurantName given → profile updated in the same transaction
  const nameless = await user("CLIENT");
  const up3 = newUploadId();
  r = await submitOrder(nameless.id, { uploadId: up3, demoId: null, fields: { ...fields, restaurantName: "La Table" }, files: [] }, s.storage);
  assert.ok("value" in r);
  assert.equal((await prisma.user.findUniqueOrThrow({ where: { id: nameless.id } })).restaurantName, "La Table");

  // orderDownloadUrl: only a path of this order's files
  assert.match((await orderDownloadUrl(orderId, prep.value.path, s.storage))!, /^https:\/\/storage\.test\/dl\//);
  assert.equal(await orderDownloadUrl(orderId, foreign, s.storage), null);
  assert.equal(await orderDownloadUrl("missing", prep.value.path, s.storage), null);

  // setOrderStatus: stale from, forbidden move, DELIVERED needs a site, statusAt updated
  assert.ok("error" in (await setOrderStatus(orderId, "IN_PROGRESS", "DELIVERED")), "stale from");
  assert.ok("error" in (await setOrderStatus(orderId, "RECEIVED", "DELIVERED")), "not a move");
  assert.equal((await prisma.order.findUniqueOrThrow({ where: { id: orderId } })).status, "RECEIVED");
  const t0 = order.statusAt;
  assert.ok("value" in (await setOrderStatus(orderId, "RECEIVED", "IN_PROGRESS")));
  const moved = await prisma.order.findUniqueOrThrow({ where: { id: orderId } });
  assert.equal(moved.status, "IN_PROGRESS");
  assert.ok(moved.statusAt > t0);
  const twice = await Promise.all([setOrderStatus(orderId, "IN_PROGRESS", "CANCELLED"), setOrderStatus(orderId, "IN_PROGRESS", "CANCELLED")]);
  assert.equal(twice.filter((x) => "value" in x).length, 1, "concurrent admins: one wins");
  assert.equal(await openOrder(client.id), null);

  // after CANCELLED a new order is accepted; DELIVERED refused without a site, then allowed
  const up4 = newUploadId();
  r = await submitOrder(client.id, { uploadId: up4, demoId: null, fields, files: [] }, s.storage);
  assert.ok("value" in r, JSON.stringify(r));
  const second = r.value.id;
  await setOrderStatus(second, "RECEIVED", "IN_PROGRESS");
  const noSite = await setOrderStatus(second, "IN_PROGRESS", "DELIVERED");
  assert.ok("error" in noSite);
  const site = await prisma.site.create({ data: { name: `e2e-${run}`, ownerId: client.id } });
  siteIds.push(site.id);
  assert.ok("value" in (await setOrderStatus(second, "IN_PROGRESS", "DELIVERED")));

  // an order linked to a site (atelier) is delivered only once that very site belongs to the client
  const own = await prisma.site.create({ data: { name: `e2e-${run}-atelier` } });
  siteIds.push(own.id);
  const linked = await prisma.order.create({ data: { userId: client.id, cuisine: "x", clientele: "y", status: "IN_PROGRESS", siteId: own.id } });
  assert.ok("error" in (await setOrderStatus(linked.id, "IN_PROGRESS", "DELIVERED")), "another site of the client is not enough");
  await prisma.site.update({ where: { id: own.id }, data: { ownerId: client.id } });
  assert.ok("value" in (await setOrderStatus(linked.id, "IN_PROGRESS", "DELIVERED")));

  // purgeOrders
  const now = new Date();
  // Shared dev DB with a fake Storage: purgeOrders must not mark a real closed order purged (its files live in the real Storage).
  const due = await prisma.order.count({ where: { status: { in: ["DELIVERED", "CANCELLED"] }, filesPurgedAt: null, statusAt: { lt: new Date(+now - PURGE_DAYS * 86_400_000) } } });
  assert.equal(due, 0, "no real order is due for purge (purgeOrders would mark it purged)");
  const old = { path: `${client.id}/${newUploadId()}/old.png`, name: "o", size: 1, mime: "image/png" };
  const recent = { path: `${client.id}/${newUploadId()}/new.png`, name: "n", size: 1, mime: "image/png" };
  const openFile = { path: `${other.id}/${newUploadId()}/open.png`, name: "p", size: 1, mime: "image/png" };
  const longAgo = new Date(+now - 40 * 86_400_000);
  for (const f of [old, recent, openFile]) s.put(f.path, 1, "image/png", longAgo);
  const oldOrder = await prisma.order.create({ data: { userId: client.id, cuisine: "x", clientele: "y", files: [old], status: "DELIVERED", statusAt: new Date(+now - 31 * 86_400_000) } });
  const recentOrder = await prisma.order.create({ data: { userId: client.id, cuisine: "x", clientele: "y", files: [recent], status: "DELIVERED", statusAt: new Date(+now - 2 * 86_400_000) } });
  await prisma.order.create({ data: { userId: other.id, cuisine: "x", clientele: "y", files: [openFile] } });
  const orphanOld = `${other.id}/${newUploadId()}/o.png`, orphanNew = `${other.id}/${newUploadId()}/n.png`;
  const ghost = `nouser-${run}/${newUploadId()}/g.png`; // folder of a deleted user (orders cascaded)
  s.put(orphanOld, 1, "image/png", new Date(+now - 25 * H));
  s.put(orphanNew, 1, "image/png", new Date(+now - 2 * H));
  s.put(ghost, 1, "image/png", new Date(+now - 25 * H));
  const res = await purgeOrders(now, s.storage);
  assert.ok(!s.objects.has(old.path), "delivered 31 days ago: files removed");
  assert.ok((await prisma.order.findUniqueOrThrow({ where: { id: oldOrder.id } })).filesPurgedAt);
  assert.ok(s.objects.has(recent.path), "delivered 2 days ago kept");
  assert.equal((await prisma.order.findUniqueOrThrow({ where: { id: recentOrder.id } })).filesPurgedAt, null);
  assert.ok(s.objects.has(openFile.path), "open order kept");
  assert.ok(!s.objects.has(orphanOld) && !s.objects.has(ghost), "orphans > 24 h removed");
  assert.ok(s.objects.has(orphanNew), "orphan of 2 h kept");
  assert.ok(s.objects.has(prep.value.path), "file of a cancelled order (< 30 days) kept");
  assert.ok(res.orders >= 1 && res.orphans >= 2, JSON.stringify(res));
  assert.equal((await purgeOrders(now, s.storage)).orders, 0, "purged once");

  // rate-limit checks (counted by the actions)
  assert.deepEqual(orderUploadChecks("u").map(([k, l, w]) => [k.split(":")[0], l, w]), [["orderupload", 30, 3600], ["orderupload", 40, 86400]]);
  assert.deepEqual(orderSubmitChecks("u").map(([k, l, w]) => [k.split(":")[0], l, w]), [["ordersubmit", 3, 86400]]);

  // cron auth
  const sec = "s".repeat(40);
  assert.equal(cronAuthorized(`Bearer ${sec}`, sec), true);
  for (const [h, k] of [[null, sec], [`Bearer ${"x".repeat(40)}`, sec], ["Bearer ", ""], ["Bearer", sec], [sec, sec], ["Bearer short", "short"], [`Bearer ${sec}`, undefined]] as const)
    assert.equal(cronAuthorized(h, k), false, String(h));

  console.log("order-store: ok");
}

main()
  .finally(async () => {
    await prisma.site.deleteMany({ where: { id: { in: siteIds } } });
    await prisma.user.deleteMany({ where: { id: { in: userIds } } }); // orders cascade
    await prisma.$disconnect();
  })
  .catch((e) => {
    console.error(e);
    process.exit(1);
  });
