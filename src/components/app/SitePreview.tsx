"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

/** Laid out at this width, then scaled down to the card. */
const WIDTH = 1280;

/** The page's own markup and styles, without its scripts (and what they would have done: reveal sections on scroll). */
function still(html: string): string | null {
  const doc = new DOMParser().parseFromString(html, "text/html");
  const site = doc.querySelector(".site-theme");
  if (!site) return null;
  doc.querySelectorAll("script, link[as=script], link[rel=modulepreload]").forEach((e) => e.remove());
  site.setAttribute("data-editing", "");
  doc.documentElement.style.overflow = "hidden";
  return `<!doctype html>${doc.documentElement.outerHTML}`;
}

/** Picture of a site: its real home page, scaled down. Fetched once near the screen; the frame runs no script (`sandbox`)
 *  and takes no pointer or focus. Fills its box. */
/** `src`: another page of the site (`apercu?slug=…`, `&version=proposition`), same route and guard. */
export function SitePreview({ siteId, src, className }: { siteId: string; src?: string; className?: string }) {
  const box = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ scale: 0, height: 0 });
  const [html, setHtml] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const el = box.current!, stop = new AbortController();
    const resized = new ResizeObserver(() => {
      if (!el.offsetWidth) return;
      const scale = el.offsetWidth / WIDTH;
      setSize({ scale, height: Math.ceil(el.offsetHeight / scale) });
    });
    const seen = new IntersectionObserver(
      async ([e]) => {
        if (!e.isIntersecting) return;
        seen.disconnect();
        try {
          const res = await fetch(src ?? `/dashboard/sites/${siteId}/apercu`, { signal: stop.signal });
          const page = res.ok ? still(await res.text()) : null;
          setHtml(page);
          setFailed(!page);
        } catch {
          if (!stop.signal.aborted) setFailed(true);
        }
      },
      { rootMargin: "300px" },
    );
    resized.observe(el);
    seen.observe(el);
    return () => { stop.abort(); resized.disconnect(); seen.disconnect(); };
  }, [siteId, src]);

  return (
    <div ref={box} aria-hidden data-site-preview={html ? "ready" : failed ? "empty" : "loading"} className={cn("relative overflow-hidden bg-muted", className)}>
      {html && size.scale > 0 ? (
        <iframe
          title="Aperçu du site"
          srcDoc={html}
          sandbox="allow-same-origin"
          tabIndex={-1}
          className="pointer-events-none absolute top-0 left-0 origin-top-left border-0 bg-background"
          style={{ width: WIDTH, height: size.height, transform: `scale(${size.scale})` }}
        />
      ) : (
        <p className={cn("absolute inset-0 grid place-items-center text-sm text-muted-foreground", !failed && "motion-safe:animate-pulse")}>{failed ? "Aperçu indisponible" : "Chargement de l’aperçu…"}</p>
      )}
    </div>
  );
}
