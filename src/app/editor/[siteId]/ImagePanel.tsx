"use client";

// « Changer l'image »: a click on a canvas photo opens this panel (outside the canvas iframe). Provider = state, panel = UI, both client-only.
import { useGetPuck } from "@measured/puck";
import { createContext, useContext, useMemo, useState, type ReactNode } from "react";
import { Modal } from "@/components/app/Modal";
import { pillOutline, pillPrimary, pillSecondary } from "@/components/ui/pills";
import { updatePath } from "@/components/puck-blocks/editing";
import type { PropPath } from "@/components/puck-blocks/image-props";
import { cn } from "@/lib/utils";
import { isImageLink } from "./slug";

export type ImageTarget = { id: string; path: PropPath; altPath: PropPath | null; src: string; alt: string };
const Ctx = createContext<{ target: ImageTarget | null; open: (t: ImageTarget) => void; close: () => void }>({ target: null, open: () => {}, close: () => {} });

export function ImageEditProvider({ children }: { children: ReactNode }) {
  const [target, setTarget] = useState<ImageTarget | null>(null);
  const value = useMemo(() => ({ target, open: setTarget, close: () => setTarget(null) }), [target]);
  return <Ctx value={value}>{children}</Ctx>;
}
export const useImageEdit = () => ({ open: useContext(Ctx).open });

/** Longest side ≤ 2400 px, orientation applied, re-encoded as WebP (JPEG where the browser cannot): a phone photo fits the limit and loses its metadata. */
export async function resizeForUpload(file: File): Promise<Blob> {
  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  } catch {
    throw new Error("format");
  }
  const scale = Math.min(1, 2400 / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  const encode = (type: string) => new Promise<Blob | null>((ok) => canvas.toBlob(ok, type, 0.85));
  let blob = await encode("image/webp");
  // Safari/iOS has no WebP encoder and silently returns a multi-MB PNG: fall back to JPEG.
  if (blob && blob.type !== "image/webp") blob = await encode("image/jpeg");
  if (!blob) throw new Error("format");
  return blob;
}

const ERRORS: Record<string, string> = {
  "too-big": "Photo trop lourde",
  quota: "Espace photo plein (100 Mo)",
  rate: "Trop de tentatives. Réessayez dans quelques minutes.",
  type: "Format non pris en charge, utilisez JPEG, PNG ou WebP",
  format: "Format non pris en charge, utilisez JPEG, PNG ou WebP",
};
const FAILED = "L'envoi a échoué. Réessayez.";
const field = "mt-1.5 block h-11 w-full rounded-xl border border-foreground/20 bg-background px-3 text-sm";

function Panel({ target, siteId, close }: { target: ImageTarget; siteId: string; close: () => void }) {
  const getPuck = useGetPuck();
  const [link, setLink] = useState(target.src);
  const [alt, setAlt] = useState(target.alt);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const valid = link.trim() !== "" && isImageLink(link);

  async function send(file: File | undefined) {
    if (!file) return;
    setBusy(true);
    setError("");
    try {
      const body = new FormData();
      body.set("siteId", siteId);
      body.set("file", await resizeForUpload(file), "photo.webp");
      const res = await fetch("/api/media", { method: "POST", body });
      const json = (await res.json().catch(() => null)) as { ok?: boolean; url?: string; error?: string } | null;
      if (json?.ok && json.url) setLink(json.url);
      else setError(ERRORS[json?.error ?? ""] ?? FAILED);
    } catch (e) {
      setError(e instanceof Error && e.message === "format" ? ERRORS.format : FAILED);
    } finally {
      setBusy(false);
    }
  }

  return (
    <Modal title="Changer l'image" onClose={close}>
      <div className="space-y-4">
        {/* eslint-disable-next-line @next/next/no-img-element -- a user photo of unknown size */}
        {valid && <img src={link} alt="" className="max-h-48 w-full rounded-xl bg-muted object-contain" />}
        <label className={cn(pillOutline, "cursor-pointer has-[:disabled]:opacity-60")}>
          {busy ? "Envoi en cours…" : "Envoyer une photo"}
          <input type="file" accept="image/jpeg,image/png,image/webp,image/avif" disabled={busy} className="sr-only" onChange={(e) => { void send(e.target.files?.[0]); e.target.value = ""; }} />
        </label>
        <label className="block text-sm font-medium">
          {"Lien de l'image"}
          <input value={link} onChange={(e) => setLink(e.target.value)} inputMode="url" className={field} />
        </label>
        {link.trim() !== "" && !valid && <p className="text-sm text-foreground/75">Utilisez un lien https:// ou envoyez une photo.</p>}
        {target.altPath && (
          <label className="block text-sm font-medium">
            Texte alternatif
            <input value={alt} onChange={(e) => setAlt(e.target.value)} className={field} />
          </label>
        )}
        {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
        <div className="flex flex-wrap justify-end gap-2">
          <button type="button" className={pillSecondary} onClick={(e) => e.currentTarget.closest("dialog")?.close()}>Annuler</button>
          <button
            type="button"
            className={pillPrimary}
            disabled={!valid || busy}
            onClick={(e) => {
              updatePath(getPuck(), target.id, [[target.path, link], ...(target.altPath ? [[target.altPath, alt] as [PropPath, unknown]] : [])]);
              e.currentTarget.closest("dialog")?.close();
            }}
          >
            Appliquer
          </button>
        </div>
      </div>
    </Modal>
  );
}

/** Mounted inside Puck (it needs the store). */
export function ImagePanel({ siteId, trial }: { siteId: string; trial: boolean }) {
  const { target, close } = useContext(Ctx);
  // A trial uploads nothing (the server refuses it too): a note instead of the panel.
  if (target && trial) return (
    <Modal title="Changer l'image" onClose={close}>
      <p className="leading-relaxed">Dans votre vrai site, cliquez sur une photo pour la remplacer.</p>
    </Modal>
  );
  return target ? <Panel key={`${target.id}:${target.src}`} target={target} siteId={siteId} close={close} /> : null;
}
