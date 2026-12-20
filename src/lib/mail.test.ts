// Run: npx tsx --conditions=react-server src/lib/mail.test.ts
import assert from "node:assert/strict";
import { mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { appUrl, mailProblem, sendMail } from "./mail";

void (async () => {
const mail = { to: "client@exemple.be", subject: "Sujet", text: "texte", html: "<p>texte</p>" };
const realFetch = globalThis.fetch;

assert.ok(mailProblem({ NODE_ENV: "production" }));
assert.equal(mailProblem({ NODE_ENV: "production", RESEND_API_KEY: "re_x", MAIL_FROM: "a@exemple.be" }), null);
assert.equal(mailProblem({ NODE_ENV: "development" }), null);

const outbox = join(mkdtempSync(join(tmpdir(), "mail-")), "out.jsonl");
assert.equal(await sendMail(mail, { NODE_ENV: "development", MAIL_OUTBOX: outbox }), true);
assert.deepEqual(JSON.parse(readFileSync(outbox, "utf8").trim()), { to: mail.to, subject: mail.subject, text: mail.text });

let call: { url: string; init: RequestInit } | undefined;
let status = 200;
globalThis.fetch = (async (url: string, init: RequestInit) => {
  call = { url, init };
  return new Response("{}", { status });
}) as typeof fetch;
const env = { NODE_ENV: "production", RESEND_API_KEY: "re_key", MAIL_FROM: "Studio <noreply@exemple.be>" } as NodeJS.ProcessEnv;
assert.equal(await sendMail(mail, env), true);
assert.equal(call!.url, "https://api.resend.com/emails");
assert.equal((call!.init.headers as Record<string, string>).Authorization, "Bearer re_key");
assert.deepEqual(JSON.parse(call!.init.body as string), { from: env.MAIL_FROM, to: [mail.to], subject: mail.subject, text: mail.text, html: mail.html });

assert.equal(await sendMail({ ...mail, replyTo: "studio@exemple.be" }, env), true);
assert.equal(JSON.parse(call!.init.body as string).reply_to, "studio@exemple.be");

status = 500;
const logged: string[] = [];
const realError = console.error;
console.error = (...a: unknown[]) => void logged.push(a.join(" "));
assert.equal(await sendMail(mail, env), false);
globalThis.fetch = (async () => {
  throw new Error(`boom ${mail.to}`);
}) as typeof fetch;
assert.equal(await sendMail(mail, env), false);
assert.equal(await sendMail(mail, { NODE_ENV: "production" }), false);
let recorded: RequestInit | undefined;
globalThis.fetch = (async (_u: string, init: RequestInit) => {
  recorded = init;
  throw new DOMException("timed out", "TimeoutError");
}) as typeof fetch;
assert.equal(await sendMail(mail, env), false);
assert.ok(recorded?.signal, "fetch gets a timeout signal");
assert.equal(await sendMail(mail, { NODE_ENV: "development", MAIL_OUTBOX: "/nonexistent-dir/x.jsonl" }), false);
console.error = realError;
globalThis.fetch = realFetch;
assert.ok(logged.length === 5 && logged.every((l) => !l.includes(mail.to)), "address never logged in clear");

assert.equal(appUrl("/reset-password?token=x", { NODE_ENV: "test", NEXT_PUBLIC_APP_DOMAIN: "exemple.be" }), "https://exemple.be/reset-password?token=x");
assert.equal(appUrl("/a", { NODE_ENV: "test", NEXT_PUBLIC_APP_DOMAIN: "localhost:3100" }), "http://localhost:3100/a");
console.log("mail ok");
})();
