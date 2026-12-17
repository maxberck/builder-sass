"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";

export type FakeBlock = "head" | "hero" | "cards" | "foot";
const COUNT: Record<FakeBlock, number> = { head: 3, hero: 3, cards: 3, foot: 2 };
const ORDER: FakeBlock[] = ["head", "hero", "cards", "foot"];

const bar = "block h-1.5 bg-current";
const photo = "checker block text-foreground/80";

// Hero title as black pixels in two stepped rows (style-card-2 ref); Journey zooms into the one nearest the page centre.
const TITLE = [1, 0, 1, 1, 0, 1, 0, 1, 1, 0, 1, 1, 0, 1, 1, 0, 1, 1, 0, 1];

/** Empty pixel wireframe of one block in layout `v` (decorative). */
function Wire({ block, v }: { block: FakeBlock; v: number }) {
  if (block === "head") {
    const logo = <span className="size-4 bg-cobalt" />;
    const links = <span className="flex gap-2">{[10, 8, 12].map((w) => <span key={w} className={bar} style={{ width: w * 3 }} />)}</span>;
    if (v === 1) return <span className="flex items-center justify-center gap-6">{links}{logo}{links}</span>;
    if (v === 2) return <span className="flex items-center justify-between">{logo}<span className="grid gap-1">{[0, 1, 2].map((k) => <span key={k} className={cn(bar, "w-5")} />)}</span></span>;
    return <span className="flex items-center justify-between">{logo}{links}</span>;
  }
  if (block === "hero") {
    const box = (
      <span className="grid w-max grid-cols-10">
        {TITLE.map((on, k) => <span key={k} data-px={on ? "" : undefined} className={cn("size-2.5 sm:size-3", on && "bg-foreground")} />)}
      </span>
    );
    const text = <span className="grid gap-2">{box}<span className={cn(bar, "w-32")} /><span className={cn(bar, "w-24 opacity-40")} /><span className="mt-1 h-4 w-16 bg-cobalt" /></span>;
    if (v === 1) return <span className={cn(photo, "grid h-full place-items-center")}><span className="border-2 border-foreground bg-paper p-3">{text}</span></span>;
    if (v === 2) return <span className="flex h-full items-center">{text}</span>;
    return <span className="grid h-full grid-cols-2 items-center gap-4"><span className={cn(photo, "h-full")} />{text}</span>;
  }
  if (block === "cards")
    return (
      <span className="grid h-full gap-2" style={{ gridTemplateColumns: `repeat(${v + 2}, minmax(0, 1fr))` }}>
        {Array.from({ length: v + 2 }, (_, k) => (
          <span key={k} className="grid content-start gap-1.5 border-2 border-foreground p-1.5">
            <span className={cn(photo, "h-6 sm:h-8")} />
            <span className={cn(bar, "w-4/5")} />
            <span className={cn(bar, "w-1/2 opacity-40")} />
          </span>
        ))}
      </span>
    );
  if (v === 1) return <span className="grid grid-cols-3 gap-4">{[0, 1, 2].map((k) => <span key={k} className="grid gap-1"><span className={cn(bar, "w-10")} /><span className={cn(bar, "w-14 opacity-40")} /><span className={cn(bar, "w-8 opacity-40")} /></span>)}</span>;
  return <span className="flex h-7 items-center gap-2 bg-foreground px-2"><span className="h-1.5 w-12 bg-background" /><span className="ml-auto h-1.5 w-8 bg-background opacity-60" /></span>;
}

/**
 * Hero mock site: an empty page in a browser window whose blocks each switch layout on click (or Enter / Space:
 * they are buttons), with a live announcement. It shows how *we* compose a page; the client's section order and
 * layout stay locked (editor-permissions.md). Its black title pixels carry `data-px` (Journey zooms into one).
 * `changed` is the announcement, with {label}, {n} and {total} placeholders.
 */
export function FakePage({ site, caption, labels, changed, className }: { site: string; caption: string; labels: Record<FakeBlock, string>; changed: string; className?: string }) {
  const [v, setV] = useState<Record<FakeBlock, number>>({ head: 0, hero: 0, cards: 1, foot: 0 });
  const [msg, setMsg] = useState("");
  const next = (b: FakeBlock) => {
    const n = (v[b] + 1) % COUNT[b];
    setV({ ...v, [b]: n });
    setMsg(changed.replace("{label}", labels[b]).replace("{n}", String(n + 1)).replace("{total}", String(COUNT[b])));
  };
  const size: Record<FakeBlock, string> = { head: "", hero: "flex-[3]", cards: "flex-[2]", foot: "" };
  return (
    <figure className={cn("flex flex-col border-2 border-foreground bg-paper", className)}>
      <div className="flex items-center justify-between border-b-2 border-foreground px-3 py-1.5 font-pixel text-sm">
        <span>{site}</span>
        <span aria-hidden className="flex gap-1"><span className="size-3 border-2 border-current" /><span className="size-3 border-2 border-current" /><span className="size-3 bg-current" /></span>
      </div>
      <div className="flex min-h-0 flex-1 flex-col gap-2 p-3">
        {ORDER.map((b) => (
          <button
            key={b}
            type="button"
            onClick={() => next(b)}
            aria-label={`${labels[b]} : mise en page ${v[b] + 1} sur ${COUNT[b]}. Changer.`}
            className={cn("group relative min-h-11 border-2 border-dashed border-transparent p-2 text-left hover:border-cobalt focus-visible:border-cobalt focus-visible:outline-none", size[b])}
          >
            <span aria-hidden className="block h-full">
              <Wire block={b} v={v[b]} />
            </span>
            <span aria-hidden className="pointer-events-none absolute top-1 right-1 hidden bg-cobalt px-1.5 py-0.5 font-mono text-[10px] text-white uppercase group-hover:block group-focus-visible:block">
              {labels[b]} {v[b] + 1}/{COUNT[b]}
            </span>
          </button>
        ))}
      </div>
      <figcaption className="border-t-2 border-foreground px-3 py-2 font-mono text-xs">{caption}</figcaption>
      <p aria-live="polite" className="sr-only">{msg}</p>
    </figure>
  );
}
