"use client";

// Guide d'accueil: the bubble anchored on a step's target (dashboard step 1, editor steps 2-10), and the dashboard's own guide.
import { useEffect, useId, useLayoutEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { restartGuideAction, setGuideStepAction } from "@/app/dashboard/guide-actions";
import { card, pillLink, pillPrimary, pillSecondary } from "@/components/ui/pills";
import { GUIDE_DONE, GUIDE_STEPS, placeBubble, type Box } from "@/lib/guide";
import { cn } from "@/lib/utils";

const shown = (el: Element | null | undefined): el is HTMLElement =>
  !!el && el.getBoundingClientRect().width > 0 && el.checkVisibility({ visibilityProperty: true });
const canvas = () => document.querySelector<HTMLIFrameElement>("#preview-frame");

/** The element at `sel` and its box in window coordinates: in the app, else in the editor canvas (scaled by Puck's zoom). Null when absent or off screen. */
function findTarget(sel: string): { el: HTMLElement; box: Box } | null {
  let hit: { el: HTMLElement; box: Box } | null = null;
  const own = document.querySelector(sel);
  if (shown(own)) hit = { el: own, box: own.getBoundingClientRect() };
  else {
    const frame = canvas();
    const el = frame?.contentDocument?.querySelector(sel);
    if (frame && shown(el)) {
      const f = frame.getBoundingClientRect(), z = f.width / frame.offsetWidth || 1, r = el.getBoundingClientRect();
      hit = { el, box: { top: f.top + r.top * z, left: f.left + r.left * z, bottom: f.top + r.bottom * z, right: f.left + r.right * z } };
    }
  }
  const b = hit?.box;
  if (!hit || !b || b.bottom <= 0 || b.top >= innerHeight || b.right <= 0 || b.left >= innerWidth) return null;
  return { el: hit.el, box: { top: b.top, left: b.left, bottom: b.bottom, right: b.right } };
}

const noop = () => () => {};

type Place = { top: number; left: number; ring: Box | null };

/**
 * Non-modal dialog: « n/10 », title, one sentence, « Passer » (« Terminer » on the last step) and « Quitter » (also Escape, from anywhere).
 * Focused at each step; placed off its target and the dock (else in the half of the screen away from the target); the target gets a cobalt ring.
 * `end`: what « Terminer » leads to (the step is then GUIDE_DONE). `anchor` / `text`: the step's target and sentence, when they differ.
 */
export function GuideBubble({ step, onSkip, onQuit, end, anchor, text }: { step: number; onSkip: () => void; onQuit: () => void; end?: ReactNode; anchor?: string; text?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const titleId = useId();
  const [place, setPlace] = useState<Place | null>(null);
  const finished = step >= GUIDE_DONE;
  const s = GUIDE_STEPS[Math.min(step, GUIDE_DONE - 1)];
  const sel = anchor ?? `[data-guide="${s.id}"]`;
  const quit = useRef(onQuit);
  useEffect(() => { quit.current = onQuit; });

  // Once placed (a hidden element takes no focus), and after the focus moves of the gesture itself (Puck, the carousel).
  const placed = !!place;
  useEffect(() => {
    if (!placed) return;
    const t = setTimeout(() => ref.current?.focus({ preventScroll: true }), 300);
    return () => clearTimeout(t);
  }, [step, finished, placed]);

  // Escape quits from anywhere, the canvas included; an Escape something else handled (the carousel's preview, a dialog) does not.
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key !== "Escape" || e.defaultPrevented || (e.target as Element).closest?.("dialog[open]")) return;
      quit.current();
    };
    const docs = [document, canvas()?.contentDocument].filter((d): d is Document => !!d);
    for (const d of docs) d.addEventListener("keydown", key);
    return () => { for (const d of docs) d.removeEventListener("keydown", key); };
  }, [step]);

  // Placed again when something moves (sizes, scrolling, the canvas' content, a dragged carousel), at most once a frame; never polled.
  useLayoutEffect(() => {
    let last = "", queued = 0;
    const off: (() => void)[] = [];
    const schedule = () => { if (!queued) queued = requestAnimationFrame(measure); };
    const sizes = new ResizeObserver(schedule);
    const changes = new MutationObserver(schedule);
    const hooked = new Set<Window>();
    const hook = (win: Window | null | undefined) => {
      if (!win || hooked.has(win)) return;
      hooked.add(win);
      changes.observe(win.document.body, { childList: true, subtree: true });
      for (const t of ["scroll", "pointerup", "transitionend"] as const) {
        win.addEventListener(t, schedule, { capture: true, passive: true });
        off.push(() => win.removeEventListener(t, schedule, { capture: true }));
      }
    };
    function measure() {
      queued = 0;
      const el = ref.current;
      if (!el) return;
      hook(window);
      hook(canvas()?.contentWindow);
      const target = finished ? null : findTarget(sel);
      // The dock, and the carousel the user works in (its tabs are a target of their own).
      const panel = s.id === "carousel" ? null : findTarget('[data-guide="carousel"]');
      const docks = [...document.querySelectorAll("nav[data-dock]")];
      for (const o of [el, target?.el, panel?.el, canvas(), ...docks]) if (o) sizes.observe(o);
      const avoid = [...docks.map((d) => d.getBoundingClientRect()), ...(panel ? [panel.box] : [])];
      const ring = target?.box ?? null;
      const next = { ...placeBubble({ w: el.offsetWidth, h: el.offsetHeight }, { w: innerWidth, h: innerHeight }, ring, avoid), ring };
      const key = JSON.stringify(next);
      if (key !== last) { last = key; setPlace(next); }
    }
    measure();
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(queued);
      sizes.disconnect();
      changes.disconnect();
      window.removeEventListener("resize", schedule);
      for (const f of off) f();
    };
  }, [sel, s.id, finished]);

  return createPortal(
    <>
      {place?.ring && (
        <div aria-hidden className="pointer-events-none fixed z-[60] rounded-xl outline-2 outline-offset-4 outline-cobalt outline-solid" style={{ top: place.ring.top, left: place.ring.left, width: place.ring.right - place.ring.left, height: place.ring.bottom - place.ring.top }} />
      )}
      <div
        ref={ref}
        role="dialog"
        aria-labelledby={titleId}
        data-guide-bubble={finished ? "end" : s.id}
        tabIndex={-1}
        style={{ top: place?.top ?? 0, left: place?.left ?? 0, visibility: place ? undefined : "hidden" }}
        className={cn(card, "fixed z-[60] w-[min(21rem,calc(100vw-1.5rem))] space-y-3 p-5 text-foreground outline-none focus-visible:ring-2 focus-visible:ring-cobalt motion-safe:transition-[top,left] motion-safe:duration-200")}
      >
        {!finished && <p className="text-xs font-medium text-cobalt">{step + 1}/10</p>}
        <h2 id={titleId} className="text-base font-semibold tracking-tight">{finished ? "Et maintenant ?" : s.title}</h2>
        {finished ? end : <p className="text-sm leading-relaxed text-foreground/75">{text ?? s.text}</p>}
        <div className="flex flex-wrap justify-end gap-2 pt-1">
          {!finished && <button type="button" className={pillLink} onClick={onQuit}>Quitter</button>}
          <button type="button" className={cn(pillLink, "bg-foreground text-background hover:bg-foreground/85")} onClick={finished ? onQuit : onSkip}>
            {finished ? "Fermer" : step === GUIDE_DONE - 1 ? "Terminer" : "Passer"}
          </button>
        </div>
      </div>
    </>,
    document.body,
  );
}

/** Dashboard: « Guide » on the trial card, and step 1 (open the editor; started on its own while `guideStep` is null). */
export function TrialGuide({ guideStep }: { guideStep: number | null }) {
  const [step, setStep] = useState(guideStep ?? 0);
  const mounted = useSyncExternalStore(noop, () => true, () => false); // the bubble is portalled to <body>
  const go = (n: number) => { setStep(n); void setGuideStepAction(n).catch(() => {}); };
  // Step 1's gesture: progress is stored before the editor's document loads.
  useEffect(() => {
    if (step !== 0) return;
    const open = (e: MouseEvent) => {
      const a = (e.target as Element).closest?.<HTMLAnchorElement>('a[data-guide="open"]');
      if (!a || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      void setGuideStepAction(1).catch(() => {}).then(() => { location.href = a.href; });
    };
    document.addEventListener("click", open, true);
    return () => document.removeEventListener("click", open, true);
  }, [step]);
  return (
    <>
      <button type="button" className={pillSecondary} onClick={() => { setStep(0); void restartGuideAction().catch(() => {}); }}>Guide</button>
      {mounted && step === 0 && <GuideBubble step={0} onSkip={() => go(1)} onQuit={() => go(GUIDE_DONE)} />}
    </>
  );
}

/** End of the guide: the two ways on. `picker`: « Essayer un autre modèle » (TrialPicker, from the editor). */
export function GuideEnd({ picker, orderHref }: { picker: ReactNode; orderHref: string }) {
  return (
    <>
      <p className="text-sm leading-relaxed text-foreground/75">Essayez un autre modèle, ou commandez celui-ci : nous préparons votre vrai site.</p>
      <div className="flex flex-wrap gap-2">
        {picker}
        <a href={orderHref} className={pillPrimary}>Commander ce modèle</a>
      </div>
    </>
  );
}
