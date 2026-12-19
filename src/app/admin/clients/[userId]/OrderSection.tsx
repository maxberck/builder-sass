"use client";

import { useState, useTransition } from "react";
import { FormError } from "@/app/login/AuthShell";
import { Badge } from "@/components/ui/badge";
import { card, cardTitle, pillDanger, pillLink, pillOutline, pillPrimary } from "@/components/ui/pills";
import { canMoveTo, type OrderFile } from "@/lib/orders";
import { cn } from "@/lib/utils";
import { orderDownloadAction, setOrderStatusAction } from "../actions";

export type OrderView = {
  id: string; status: string; cuisine: string; clientele: string; ambiance: string; styleWish: string; notes: string;
  model: string; modelHref: string | null; files: OrderFile[]; createdAt: string; purgedAt: string | null;
};

const LABEL: Record<string, string> = { RECEIVED: "Reçue", IN_PROGRESS: "En préparation", DELIVERED: "Livrée", CANCELLED: "Annulée" };
const size = (n: number) => (n >= 1024 * 1024 ? `${(n / 1024 / 1024).toFixed(1).replace(".", ",")} Mo` : `${Math.max(1, Math.round(n / 1024))} Ko`);
const kind = (mime: string) => (mime === "application/pdf" ? "PDF" : "Image");

function Download({ orderId, file }: { orderId: string; file: OrderFile }) {
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  return (
    <>
      <button
        type="button"
        disabled={pending}
        className={pillLink}
        onClick={() => start(async () => {
          setError(null);
          const r = await orderDownloadAction(orderId, file.path);
          if ("url" in r) window.location.assign(r.url);
          else setError(r.error);
        })}
      >
        {pending ? "Préparation…" : "Télécharger"}<span className="sr-only"> {file.name}</span>
      </button>
      {error && <span role="alert" className="text-sm text-destructive">{error}</span>}
    </>
  );
}

function Actions({ order, hasSite }: { order: OrderView; hasSite: boolean }) {
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const move = (to: string) => start(async () => setError((await setOrderStatusAction(order.id, order.status, to)).error));
  const can = (to: string) => canMoveTo(order.status, to);
  if (!can("IN_PROGRESS") && !can("DELIVERED") && !can("CANCELLED")) return null;
  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center gap-2">
        {can("IN_PROGRESS") && <button type="button" disabled={pending} className={pillPrimary} onClick={() => move("IN_PROGRESS")}>Passer en préparation</button>}
        {can("DELIVERED") && <button type="button" disabled={pending || !hasSite} className={pillPrimary} onClick={() => move("DELIVERED")}>Marquer livrée</button>}
        {can("CANCELLED") && (
          <button type="button" disabled={pending} className={pillDanger} onClick={() => confirm("Annuler cette commande ? Cette action est définitive.") && move("CANCELLED")}>Annuler</button>
        )}
      </div>
      {can("DELIVERED") && !hasSite && <p className="text-sm text-muted-foreground">Attribuez d&apos;abord un site à ce client</p>}
      <FormError message={error ?? undefined} />
    </div>
  );
}

function Order({ order, hasSite }: { order: OrderView; hasSite: boolean }) {
  const texts = [["Type de cuisine", order.cuisine], ["Clientèle", order.clientele], ["Ambiance", order.ambiance], ["Style souhaité", order.styleWish], ["Remarques", order.notes]] as const;
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-2 text-sm">
        <Badge variant="outline">{LABEL[order.status] ?? order.status}</Badge>
        <span className="text-muted-foreground">Passée le {order.createdAt}</span>
      </div>
      <dl className="grid gap-x-6 gap-y-3 text-sm sm:grid-cols-2">
        <div>
          <dt className="text-muted-foreground">Modèle</dt>
          <dd>{order.modelHref ? <a href={order.modelHref} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">{order.model}</a> : order.model}</dd>
        </div>
        {texts.map(([label, value]) => value && (
          <div key={label}><dt className="text-muted-foreground">{label}</dt><dd className="whitespace-pre-line break-words">{value}</dd></div>
        ))}
      </dl>
      <div className="space-y-2">
        <h4 className="text-sm font-medium">Fichiers</h4>
        {order.purgedAt ? (
          <p className="text-sm text-muted-foreground">Fichiers supprimés le {order.purgedAt}</p>
        ) : order.files.length === 0 ? (
          <p className="text-sm text-muted-foreground">Aucun fichier.</p>
        ) : (
          <ul className="space-y-2">
            {order.files.map((f) => (
              <li key={f.path} className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
                <span className="break-all">{f.name}</span>
                <span className="text-muted-foreground">{kind(f.mime)} · {size(f.size)}</span>
                <Download orderId={order.id} file={f} />
              </li>
            ))}
          </ul>
        )}
      </div>
      <Actions order={order} hasSite={hasSite} />
    </div>
  );
}

export function OrderSection({ orders, hasSite }: { orders: OrderView[]; hasSite: boolean }) {
  const [latest, ...older] = orders;
  return (
    <section aria-labelledby="commande" className={cn(card, "space-y-5 p-5 sm:p-7")}>
      <h2 id="commande" className={cardTitle}>Commande</h2>
      {!latest && <p className="text-muted-foreground">Aucune commande.</p>}
      {latest && <Order order={latest} hasSite={hasSite} />}
      {older.length > 0 && (
        <details className="space-y-5 border-t border-foreground/10 pt-4">
          <summary className={cn(pillOutline, "w-fit cursor-pointer")}>Commandes précédentes ({older.length})</summary>
          {older.map((o) => <div key={o.id} className="border-t border-foreground/10 pt-5 first:border-0 first:pt-0"><Order order={o} hasSite={hasSite} /></div>)}
        </details>
      )}
    </section>
  );
}
