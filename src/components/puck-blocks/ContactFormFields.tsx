"use client";

import { useState, type FormEvent } from "react";
import type { ContactError, ContactResult } from "@/lib/contact-messages";
import { CONTACT_LIMITS } from "@/lib/contact";

const MESSAGES: Record<"ok" | ContactError, string> = {
  ok: "Merci, votre message a bien été envoyé.",
  invalid: "Vérifiez les champs : un nom, un e-mail valide et un message sont requis.",
  "no-site": "Ce formulaire fonctionne uniquement sur le site publié (domaine personnalisé), pas dans l'aperçu.",
  rate: "Trop de tentatives. Réessayez dans quelques minutes.",
  server: "L'envoi a échoué. Réessayez plus tard.",
};

type Status = { state: "idle" | "sending" } | { state: "done"; key: "ok" | ContactError };

/** Interactive part of the ContactForm block: posts JSON to /api/contact on the site's own domain. */
export function ContactFormFields({ showPhone, submitLabel, inputClass, buttonClass, preview = false }: { showPhone: boolean; submitLabel: string; inputClass: string; buttonClass: string; preview?: boolean }) {
  const [status, setStatus] = useState<Status>({ state: "idle" });

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (preview) return;
    const form = e.currentTarget;
    setStatus({ state: "sending" });
    let key: "ok" | ContactError = "server";
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ ...Object.fromEntries(new FormData(form)), sourcePath: location.pathname }),
      });
      const data = (await res.json()) as ContactResult;
      key = data.ok ? "ok" : (data.error in MESSAGES ? data.error : "server");
    } catch {}
    if (key === "ok") form.reset();
    setStatus({ state: "done", key });
  }

  const sending = status.state === "sending";
  return (
    <form onSubmit={onSubmit} className="grid gap-4 sm:grid-cols-2">
      <label className="grid gap-1.5 text-sm font-medium">
        Nom
        <input name="name" required maxLength={CONTACT_LIMITS.name} autoComplete="name" className={inputClass} />
      </label>
      <label className="grid gap-1.5 text-sm font-medium">
        E-mail
        <input name="email" type="email" required maxLength={CONTACT_LIMITS.email} autoComplete="email" className={inputClass} />
      </label>
      {showPhone && (
        <label className="grid gap-1.5 text-sm font-medium sm:col-span-2">
          Téléphone
          <input name="phone" type="tel" maxLength={CONTACT_LIMITS.phone} autoComplete="tel" className={inputClass} />
        </label>
      )}
      <label className="grid gap-1.5 text-sm font-medium sm:col-span-2">
        Message
        <textarea name="message" required rows={5} maxLength={CONTACT_LIMITS.message} className={inputClass} />
      </label>
      {/* Honeypot: hidden from people and assistive tech, bots fill it. */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label>
          Site web
          <input name="website" type="text" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      <button
        type="submit"
        disabled={sending || preview}
        className={`rounded-lg px-5 py-2.5 font-medium disabled:opacity-60 sm:col-span-2 ${buttonClass}`}
      >
        {sending ? "Envoi…" : submitLabel}
      </button>
      <p role="status" aria-live="polite" className="text-sm sm:col-span-2">
        {preview ? "Aperçu : formulaire désactivé." : status.state === "done" ? MESSAGES[status.key] : ""}
      </p>
    </form>
  );
}
