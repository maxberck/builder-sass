"use client";

import { FileText, ImageIcon, Upload } from "lucide-react";
import Link from "next/link";
import { useActionState, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { FormError } from "@/app/login/AuthShell";
import { field } from "@/components/ui/input";
import { card, cardTitle, pillLink, pillOutline, pillPrimary, pillSecondary } from "@/components/ui/pills";
import { checkUpload, FIELD_LIMITS, MAX_FILES, ORDER_MIME } from "@/lib/orders";
import { cn } from "@/lib/utils";
import { prepareOrderUploadAction, resumeUploadsAction, submitOrderAction, type OrderState } from "./actions";

type Item = { key: string; name: string; size: number; mime: string; path?: string; progress: number; error?: string; file?: File };
type Draft = { uploadId: string; fields: Record<string, string>; files: { path: string; name: string; size: number; mime: string }[] };

const UPLOAD_ID = /^[A-Za-z0-9_-]{22}$/;
const ACCEPT = [...Object.keys(ORDER_MIME), ".heic", ".heif", ".pdf"].join(",");
const TEXT_FIELDS = ["restaurantName", "cuisine", "clientele", "ambiance", "styleWish", "notes"];
const draftKey = (uid: string) => `commande:${uid}`;
const NETWORK = "L’envoi a échoué (connexion coupée ?).";
const big = "h-11 px-4 text-sm"; // 44 px touch targets

// Some systems (Windows, Android) give HEIC photos no type: read it from the extension.
const mimeOf = (f: File) => f.type || ({ heic: "image/heic", heif: "image/heif" } as Record<string, string>)[f.name.split(".").pop()?.toLowerCase() ?? ""] || "";
const sizeFr = (n: number) => (n < 1024 * 1024 ? `${Math.max(1, Math.round(n / 1024))} Ko` : `${(n / 1024 / 1024).toLocaleString("fr-BE", { maximumFractionDigits: 1 })} Mo`);

function readDraft(uid: string): Draft | null {
  try {
    const d = JSON.parse(sessionStorage.getItem(draftKey(uid)) ?? "null");
    if (!d || typeof d.uploadId !== "string" || !UPLOAD_ID.test(d.uploadId) || !Array.isArray(d.files) || !d.fields || typeof d.fields !== "object") return null;
    const files = d.files.filter((f: Draft["files"][number]) => typeof f?.path === "string" && typeof f.name === "string" && typeof f.size === "number" && typeof f.mime === "string");
    return { uploadId: d.uploadId, fields: d.fields, files };
  } catch {
    return null;
  }
}

/** PUT straight to the signed Storage URL; XHR rather than fetch for upload progress. */
function put(url: string, file: File, type: string, onProgress: (p: number) => void, onStart: (x: XMLHttpRequest) => void): Promise<boolean> {
  return new Promise((resolve) => {
    const x = new XMLHttpRequest();
    onStart(x);
    x.open("PUT", url);
    x.setRequestHeader("Content-Type", type);
    x.upload.onprogress = (e) => e.lengthComputable && onProgress(e.loaded / e.total);
    x.onload = () => resolve(x.status >= 200 && x.status < 300);
    x.onerror = x.onabort = x.ontimeout = () => resolve(false);
    x.send(file);
  });
}

/** Removes the tab's draft once the order is recorded (confirmation and open-order views). */
export function ClearDraft({ uid }: { uid: string }) {
  useEffect(() => {
    try {
      sessionStorage.removeItem(draftKey(uid));
    } catch {}
  }, [uid]);
  return null;
}

function TextField({ name, label, help, required, long, value, error }: {
  name: string; label: string; help: string; required?: boolean; long?: boolean; value?: string; error?: string;
}) {
  const ids = [`${name}-aide`, error && `${name}-erreur`].filter(Boolean).join(" ");
  const common = {
    id: name, name, required, defaultValue: value, "aria-describedby": ids, "aria-invalid": error ? true : undefined,
    maxLength: name === "restaurantName" ? 80 : FIELD_LIMITS[name as keyof typeof FIELD_LIMITS],
  };
  return (
    <div className="grid gap-1.5">
      <label htmlFor={name} className="text-sm font-medium">
        {label}{!required && <span className="font-normal text-muted-foreground"> (facultatif)</span>}
      </label>
      <p id={`${name}-aide`} className="text-sm text-muted-foreground">{help}</p>
      {long ? <textarea {...common} rows={4} className={cn(field, "min-h-28 py-2.5 leading-relaxed")} /> : <input {...common} className={cn(field, "h-11")} />}
      {error && <p id={`${name}-erreur`} role="alert" className="text-sm font-medium text-destructive">{error}</p>}
    </div>
  );
}

type Props = { uid: string; uploadId: string; modelKey: string | null; restaurantName: string };
const noop = () => () => {};

/** The server renders the form without draft; once in the browser it is remounted with this tab's draft, if any. */
export function OrderForm(props: Props) {
  const browser = useSyncExternalStore(noop, () => true, () => false);
  return browser ? <Form key="draft" {...props} draft={readDraft(props.uid)} /> : <Form {...props} draft={undefined} />;
}

function Form({ uid, uploadId: fresh, modelKey, restaurantName, draft }: Props & { draft: Draft | null | undefined }) {
  const [state, action, pending] = useActionState(submitOrderAction, { error: null } as OrderState);
  const [initial] = useState(draft);
  const [uploadId] = useState(initial?.uploadId ?? fresh);
  const [items, setItems] = useState<Item[]>(() => (initial?.files ?? []).map((f) => ({ ...f, key: f.path, progress: 1 })));
  const [dragging, setDragging] = useState(false);
  const seq = useRef(0);
  // Uploads in flight (null while the URL is being signed): « Retirer » aborts them, so a removed file never lands.
  const uploads = useRef(new Map<string, XMLHttpRequest | null>());
  const formRef = useRef<HTMLFormElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const otherStyle = modelKey === null;
  const values = state.values ?? initial?.fields ?? {};
  const errorOn = (f: string) => (state.field === f ? state.error ?? undefined : undefined);
  const busy = items.some((i) => !i.path && !i.error);
  const failed = items.some((i) => i.error);
  const done = items.filter((i) => i.path);

  // Same tab reloaded (a phone does that): reuse its uploadId and show the files still in Storage.
  // Draft files are shown at once, then dropped when Storage no longer has them (expired, purged); offline, the submit re-checks them.
  useEffect(() => {
    if (!initial) return;
    const paths = new Set(initial.files.map((f) => f.path));
    resumeUploadsAction(initial.uploadId).then(
      (live) => {
        const there = new Set(live.map((f) => f.path));
        setItems((now) => now.filter((i) => !paths.has(i.key) || there.has(i.key)));
      },
      () => {},
    );
  }, [initial]);

  function save() {
    const form = formRef.current;
    if (!form || initial === undefined) return; // hydration pass: the draft isn't read yet, don't overwrite it
    const data = new FormData(form);
    const fields = Object.fromEntries(TEXT_FIELDS.map((k) => [k, String(data.get(k) ?? "")]));
    const files = items.filter((i) => i.path).map(({ path, name, size, mime }) => ({ path: path!, name, size, mime }));
    try {
      sessionStorage.setItem(draftKey(uid), JSON.stringify({ uploadId, fields, files } satisfies Draft));
    } catch {}
  }
  // eslint-disable-next-line react-hooks/exhaustive-deps -- save reads the latest items itself
  useEffect(save, [items]);

  const patch = (key: string, p: Partial<Item>) => setItems((all) => all.map((i) => (i.key === key ? { ...i, ...p } : i)));

  async function send(key: string, file: File, type: string) {
    patch(key, { error: undefined, progress: 0 });
    uploads.current.set(key, null);
    const prep = await prepareOrderUploadAction(uploadId, { name: file.name, size: file.size, type }).catch(() => null);
    if (!uploads.current.has(key)) return; // removed meanwhile
    if (!prep || "error" in prep) uploads.current.delete(key);
    if (!prep) return patch(key, { error: NETWORK });
    if ("error" in prep) return patch(key, { error: prep.error, file: undefined });
    const ok = await put(prep.url, file, type, (progress) => patch(key, { progress }), (x) => uploads.current.set(key, x));
    uploads.current.delete(key);
    patch(key, ok ? { path: prep.path, progress: 1, file: undefined } : { error: NETWORK });
  }

  function remove(key: string) {
    const x = uploads.current.get(key);
    uploads.current.delete(key);
    x?.abort();
    setItems((all) => all.filter((i) => i.key !== key));
  }

  function add(list: FileList | null) {
    if (!list) return;
    let kept = items.filter((i) => !i.error).length;
    const added: Item[] = [];
    for (const file of Array.from(list)) {
      const type = mimeOf(file);
      const key = `f${seq.current++}`;
      const ok = checkUpload({ name: file.name, size: file.size, type }, kept);
      const item: Item = { key, name: file.name, size: file.size, mime: type, progress: 0 };
      if ("error" in ok) item.error = ok.error;
      else {
        kept++;
        item.file = file;
        void send(key, file, type);
      }
      added.push(item);
    }
    setItems((all) => [...all, ...added]);
  }

  return (
    // Remount on returned or restored values: React resets the form after the action.
    <form key={JSON.stringify(values)} ref={formRef} action={action} onInput={save} className={cn(card, "space-y-6 p-5 sm:p-7")}>
      <h2 className={cardTitle}>Votre restaurant</h2>
      <input type="hidden" name="uploadId" value={uploadId} />
      {modelKey && <input type="hidden" name="modele" value={modelKey} />}
      <input type="hidden" name="files" value={JSON.stringify(done.map(({ path, name }) => ({ path, name })))} />

      {restaurantName ? (
        <p className="flex flex-wrap items-center gap-x-3 gap-y-2 text-sm">
          <span><span className="text-muted-foreground">Restaurant : </span><span className="font-medium break-words">{restaurantName}</span></span>
          <Link href="/dashboard/profil" className={cn(pillLink, "h-11 px-4 text-sm")}>Modifier<span className="sr-only"> le nom dans votre profil</span></Link>
        </p>
      ) : (
        <TextField name="restaurantName" label="Nom du restaurant" help="Il apparaîtra sur votre site." required value={values.restaurantName} error={errorOn("restaurantName")} />
      )}
      <TextField name="cuisine" label="Votre cuisine" help="Ex. : bistrot belge, ramen, pizza au feu de bois…" required value={values.cuisine} error={errorOn("cuisine")} />
      <TextField name="clientele" label="Votre clientèle" help="Qui vient chez vous ? Familles, midi d’affaires, couples le soir…" required long value={values.clientele} error={errorOn("clientele")} />
      <TextField name="ambiance" label="L’ambiance du lieu" help="Décrivez votre salle en quelques mots : chaleureuse, design, rustique…" long value={values.ambiance} error={errorOn("ambiance")} />
      {otherStyle && (
        <TextField name="styleWish" label="Le style souhaité" help="Un site que vous aimez, des couleurs, une impression à donner…" required long value={values.styleWish} error={errorOn("styleWish")} />
      )}
      <TextField name="notes" label="Autre chose à savoir" help="Horaires particuliers, plats signatures, ce qui vous rend fier…" long value={values.notes} error={errorOn("notes")} />

      {/* min-w-0: a fieldset (and an auto grid column) is as wide as its content, a long file name would widen the page. */}
      <fieldset className="grid min-w-0 grid-cols-1 gap-1.5" aria-describedby={cn("files-aide", errorOn("files") && "files-erreur")}>
        <legend className="text-sm font-medium">Vos fichiers <span className="font-normal text-muted-foreground">(facultatif)</span></legend>
        <p id="files-aide" className="text-sm text-muted-foreground">
          Votre carte, des photos de la salle et des plats, votre logo. Les photos de téléphone conviennent.
          <span className="block">JPG, PNG, WebP, HEIC ou PDF, 20 Mo et {MAX_FILES} fichiers maximum.</span>
        </p>
        <div
          onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => { e.preventDefault(); setDragging(false); add(e.dataTransfer.files); }}
          className={cn("mt-1 flex flex-col items-center gap-3 rounded-2xl border-2 border-dashed border-foreground/20 px-4 py-6 text-center transition-colors", dragging && "border-foreground/60 bg-foreground/[0.04]")}
        >
          <Upload aria-hidden className="size-6 text-muted-foreground" />
          <button type="button" onClick={() => inputRef.current?.click()} className={cn(pillOutline, big)}>Choisir des fichiers</button>
          <p className="text-sm text-muted-foreground max-sm:hidden">ou déposez-les ici</p>
          <input ref={inputRef} type="file" multiple accept={ACCEPT} hidden onChange={(e) => { add(e.target.files); e.target.value = ""; }} />
        </div>
        {items.length > 0 && (
          <ul aria-label="Fichiers joints" className="mt-2 space-y-2">
            {items.map((i) => {
              const Icon = i.mime === "application/pdf" ? FileText : ImageIcon;
              return (
                <li key={i.key} className={cn("rounded-2xl bg-foreground/[0.04] p-3", i.error && "bg-destructive/10")}>
                  <div className="flex items-center gap-3">
                    <Icon aria-hidden className="size-5 shrink-0 text-muted-foreground" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium">{i.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {sizeFr(i.size)} · {i.error ? "non envoyé" : i.path ? "envoyé" : `envoi… ${Math.round(i.progress * 100)} %`}
                      </p>
                    </div>
                    <button type="button" onClick={() => remove(i.key)} className={cn(pillSecondary, big)}>
                      Retirer<span className="sr-only"> {i.name}</span>
                    </button>
                  </div>
                  {!i.path && !i.error && (
                    <div role="progressbar" aria-label={`Envoi de ${i.name}`} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(i.progress * 100)} className="mt-2 h-1.5 overflow-hidden rounded-full bg-foreground/10">
                      <div className="h-full rounded-full bg-cobalt transition-[width]" style={{ width: `${i.progress * 100}%` }} />
                    </div>
                  )}
                  {i.error && (
                    <div className="mt-2 flex flex-wrap items-center gap-2">
                      <p role="alert" className="flex-1 text-sm">{i.error}</p>
                      {i.file && <button type="button" onClick={() => send(i.key, i.file!, i.mime)} className={cn(pillOutline, big)}>Réessayer</button>}
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        )}
        {errorOn("files") && <p id="files-erreur" role="alert" className="text-sm font-medium text-destructive">{errorOn("files")}</p>}
      </fieldset>

      {!state.field && <FormError message={state.error ?? undefined} />}
      <div className="space-y-2">
        <button type="submit" disabled={pending || busy || failed} className={cn(pillPrimary, "h-12 w-full px-6 text-base sm:w-auto")}>
          {pending ? "Envoi…" : "Envoyer ma commande"}
        </button>
        {(busy || failed) && (
          <p className="text-sm text-muted-foreground">
            {busy ? "Patientez : des fichiers sont encore en cours d’envoi." : "Retirez ou renvoyez les fichiers non envoyés pour continuer."}
          </p>
        )}
      </div>
    </form>
  );
}
