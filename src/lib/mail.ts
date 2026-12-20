import "server-only";
import { appendFileSync } from "node:fs";

export type Mail = { to: string; subject: string; text: string; html: string; replyTo?: string };

export function mailProblem(env: NodeJS.ProcessEnv): string | null {
  if (env.NODE_ENV !== "production") return null;
  if (!env.RESEND_API_KEY?.trim()) return "RESEND_API_KEY is missing";
  if (!env.MAIL_FROM?.trim()) return "MAIL_FROM is missing";
  return null;
}

export function appUrl(path: string, env = process.env): string {
  const domain = env.NEXT_PUBLIC_APP_DOMAIN ?? "";
  return `${domain.startsWith("localhost") ? "http" : "https"}://${domain}${path}`;
}

// Logs never carry the address, at most its domain.
const domainOf = (to: string) => to.split("@")[1] ?? "?";

export async function sendMail(m: Mail, env = process.env): Promise<boolean> {
  const problem = mailProblem(env);
  if (problem) {
    console.error(`[mail] ${problem}`);
    return false;
  }
  const key = env.RESEND_API_KEY?.trim();
  if (!key) {
    // Outside production without a key: the message goes to the outbox file, else the console.
    const line = JSON.stringify({ to: m.to, subject: m.subject, text: m.text, replyTo: m.replyTo });
    try {
      if (env.MAIL_OUTBOX) appendFileSync(env.MAIL_OUTBOX, `${line}\n`);
      else console.log(`[mail] ${line}`);
      return true;
    } catch {
      console.error("[mail] outbox is not writable");
      return false;
    }
  }
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      signal: AbortSignal.timeout(8000),
      body: JSON.stringify({ from: env.MAIL_FROM, to: [m.to], subject: m.subject, text: m.text, html: m.html, reply_to: m.replyTo }),
    });
    if (!res.ok) console.error(`[mail] Resend answered ${res.status} for a message to ${domainOf(m.to)}`);
    return res.ok;
  } catch {
    console.error(`[mail] Resend request failed for a message to ${domainOf(m.to)}`);
    return false;
  }
}
