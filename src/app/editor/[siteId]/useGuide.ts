"use client";

// Guide d'accueil in the editor: its step (shared by the bar's « Guide » and the bubble) and the detection of each step's gesture.
import type { Data } from "@measured/puck";
import { createContext, createElement, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { restartGuideAction, setGuideStepAction } from "@/app/dashboard/guide-actions";
import { GUIDE_APPLIED, GUIDE_DONE, type GuideStepId } from "@/lib/guide";
import { usePuck, useStylePreview } from "./StyleCarousel";

type Guide = { step: number; go: (n: number) => void; restart: () => void };
const GuideState = createContext<Guide | null>(null);
/** Null: no guide (not a trial, or not a client). */
export const useGuideState = () => useContext(GuideState);

/**
 * Wraps Puck: a step change re-renders the bubble and the bar's button, never Puck (its element is the same child).
 * The editor starts at its first step (index 1): « open » is the dashboard's, and its gesture is done once here.
 */
export function GuideProvider({ initial, children }: { initial: number | null; children: ReactNode }) {
  const [step, setStep] = useState(initial === null ? GUIDE_DONE : Math.max(initial, 1));
  const go = useCallback((n: number) => { setStep(n); void setGuideStepAction(n).catch(() => {}); }, []);
  const restart = useCallback(() => { setStep(1); void restartGuideAction().catch(() => {}); }, []);
  const value = useMemo(() => (initial === null ? null : { step, go, restart }), [initial, step, go, restart]);
  return createElement(GuideState, { value }, children);
}

const tones = (v: unknown): unknown[] =>
  Array.isArray(v) ? v.flatMap(tones) : v && typeof v === "object" ? [(v as { tone?: unknown }).tone, ...Object.values(v).flatMap(tones)] : [];
/** Root theme and every section colour (slots included). */
const looks = (d: Data) => JSON.stringify([(d.root.props as { theme?: unknown } | undefined)?.theme, tones(d.content)]);

/**
 * Calls `advance` once the step's gesture is done, from the existing state: Puck's store, the canvas tool, the publish phase.
 * On an edge only: what was already true when the step started does not count (a block already selected, the phone canvas).
 * `advance(href)`: the gesture leaves the page (another page of the site): progress is stored before `href` loads.
 */
export function useGuide(step: GuideStepId | null, phase: string, advance: (href?: string) => void) {
  const { tool } = useStylePreview();
  const selected = usePuck((s) => !!s.selectedItem);
  const index = usePuck((s) => s.history.index);
  const data = usePuck((s) => s.appState.data);
  const width = usePuck((s) => s.appState.ui.viewports.current.width);
  // What the step started from.
  const base = useRef<{ step: GuideStepId; index: number; data: Data; phase: string; width: number; picked: boolean } | null>(null);
  const next = useRef(advance);
  useEffect(() => { next.current = advance; });

  useEffect(() => {
    if (!step) { base.current = null; return; }
    const picked = tool === "select" && selected;
    const b = base.current?.step === step ? base.current : (base.current = { step, index, data, phase, width, picked });
    if (phase === "publishing") b.phase = phase;
    if (!picked) b.picked = false; // a pick held since the start counts once dropped and made again
    if (index > b.index) b.index = index; // Puck records the last change a moment later: undo = below the highest index seen
    if (step === "text") {
      // A text edit counts once the typing pauses: the bubble takes the focus, the caret must not lose keystrokes.
      if (tool !== "text" || data === b.data || JSON.stringify(data.content) === JSON.stringify(b.data.content)) return;
      const t = setTimeout(() => next.current(), 1200);
      return () => clearTimeout(t);
    }
    const done =
      step === "select" ? picked && !b.picked
      : step === "undo" ? index < b.index
      : step === "theme" ? data !== b.data && looks(data) !== looks(b.data)
      : step === "phone" ? width !== b.width
      : step === "publish" ? phase === "done" && b.phase !== "done"
      : false;
    if (done) next.current();
  }, [step, tool, selected, index, data, width, phase]);

  useEffect(() => {
    if (step !== "carousel") return;
    const applied = () => next.current();
    window.addEventListener(GUIDE_APPLIED, applied);
    return () => window.removeEventListener(GUIDE_APPLIED, applied);
  }, [step]);

  // Another page of the site: the switcher's link loads once the progress is stored (its own click still keeps the edits).
  useEffect(() => {
    if (step !== "pages") return;
    const leave = (e: MouseEvent) => {
      const a = (e.target as Element).closest?.<HTMLAnchorElement>('[data-guide="pages"] a[href]');
      if (!a || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      next.current(a.href);
    };
    document.addEventListener("click", leave, true);
    return () => document.removeEventListener("click", leave, true);
  }, [step]);
}
