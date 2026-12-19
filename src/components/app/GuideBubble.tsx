"use client";

// Guide d'accueil: the bubble anchored on a step's target (dashboard step 1, editor steps 2-10), and the dashboard's own guide.
import { useEffect, useId, useLayoutEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { restartGuideAction, setGuideStepAction } from "@/app/dashboard/guide-actions";
import { card, pillLink, pillPrimary, pillSecondary } from "@/components/ui/pills";
import { GUIDE_DONE, GUIDE_STEPS, placeBubble, type Box, type GuideStepId } from "@/lib/guide";
import { cn } from "@/lib/utils";

/** Puck's own viewport button carries no attribute of ours. */
const SELECTOR: Partial<Record<GuideStepId, string>> = { phone: 'button[title="Switch to Small viewport"]' };

const shown = (el: Element | null | undefined): el is HTMLElement =>
  !!el && el.getBoundingClientRect().width > 0 && el.checkVisibility({ visibilityProperty: true });

/** The step's target in window coordinates: in the app, else in the editor canvas (scaled by Puck's zoom). Null when absent or off screen. */
function targetBox(id: GuideStepId): Box | null {
  const sel = SELECTOR[id] ?? `[data-guide="${id}"]`;
  let box: Box | null = null;
  const own = document.querySelector(sel);
  if (shown(own)) box = own.getBoundingClientRect();
  else {
    const frame = document.querySelector<HTMLIFrameElement>("#preview-frame");
    const el = frame?.contentDocument?.querySelector(sel);
    if (frame && shown(el)) {
      const f = frame.getBoundingClientRect(), z = f.width / frame.offsetWidth || 1, r = el.getBoundingClientRect();
      box = { top: f.top + r.top * z, left: f.left + r.left * z, bottom: f.top + r.bottom * z, right: f.left + r.right * z };
    }
  }
  if (!box || box.bottom <= 0 || box.top >= innerHeight || box.right <= 0 || box.left >= innerWidth) return null;
  return { top: box.top, left: box.left, bottom: box.bottom, right: box.right };
}

const noop = () => () => {};

type Place = { top: number; left: number; ring: Box | null };

/**
 * Non-modal dialog: « n/10 », title, one sentence, « Passer » (« Terminer » on the last step) and « Quitter » (also Escape).
 * Focused at each step; placed off its target and the dock (else centred above the dock); the target gets a cobalt ring.
 * `end`: what « Terminer » leads to (the step is then GUIDE_DONE).
 */
export function GuideBubble({ step, onSkip, onQuit, end }: { step: number; onSkip: () => void; onQuit: () => void; end?: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const titleId = useId();
  const [place, setPlace] = useState<Place | null>(null);
  const finished = step >= GUIDE_DONE;
  const s = GUIDE_STEPS[Math.min(step, GUIDE_DONE - 1)];

  // Once placed (a hidden element takes no focus), and after the focus moves of the gesture itself (Puck, the carousel).
  const placed = !!place;
  useEffect(() => {
    if (!placed) return;
    const t = setTimeout(() => ref.current?.focus({ preventScroll: true }), 300);
    return () => clearTimeout(t);
  }, [step, finished, placed]);
  // Targets move (sidebars, carousel, scrolling canvas): follow them every frame, render only on a change.
  useLayoutEffect(() => {
    let frame = 0, last = "";
    const tick = () => {
      const el = ref.current;
      if (el) {
        const ring = finished ? null : targetBox(s.id);
        // The dock, and the carousel the user works in (its tabs are a target of their own).
        const panel = s.id === "carousel" ? null : targetBox("carousel");
        const avoid = [...[...document.querySelectorAll("nav[data-dock]")].map((d) => d.getBoundingClientRect()), ...(panel ? [panel] : [])];
        const next = { ...placeBubble({ w: el.offsetWidth, h: el.offsetHeight }, { w: innerWidth, h: innerHeight }, ring, avoid), ring };
        const key = JSON.stringify(next);
        if (key !== last) { last = key; setPlace(next); }
      }
      frame = requestAnimationFrame(tick);
    };
    tick();
    return () => cancelAnimationFrame(frame);
  }, [s.id, finished]);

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
        onKeyDown={(e) => { if (e.key === "Escape") { e.stopPropagation(); onQuit(); } }}
        style={{ top: place?.top ?? 0, left: place?.left ?? 0, visibility: place ? undefined : "hidden" }}
        className={cn(card, "fixed z-[60] w-[min(21rem,calc(100vw-1.5rem))] space-y-3 p-5 text-foreground outline-none focus-visible:ring-2 focus-visible:ring-cobalt motion-safe:transition-[top,left] motion-safe:duration-200")}
      >
        {!finished && <p className="text-xs font-medium text-cobalt">{step + 1}/10</p>}
        <h2 id={titleId} className="text-base font-semibold tracking-tight">{finished ? "Et maintenant ?" : s.title}</h2>
        {finished ? end : <p className="text-sm leading-relaxed text-foreground/75">{s.text}</p>}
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
