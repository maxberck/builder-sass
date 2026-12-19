"use client";

// The canvas tools: « Sélection » (frame and carousel of the picked block) and « Texte » (inline editing, no frame, no panel). Nothing without one.
import { useGetPuck, type Overrides, type PuckApi } from "@measured/puck";
import { TextCursorInput } from "lucide-react";
import { useCallback, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { cn } from "@/lib/utils";
import { AllowedStyles, Carousel, GAP, moveTo, Panel, seenCanvas, tile, tool, usePuck, useStylePreview } from "./StyleCarousel";
import { findImageProp, getPath } from "@/components/puck-blocks/image-props";
import { useImageEdit } from "./ImagePanel";
import { pageFields, styleFields } from "./styles";

const canvas = () => document.querySelector<HTMLIFrameElement>("#preview-frame")?.contentDocument;
/** The Navbar's opened phone sheet (top layer: above the frame and the carousel). */
const OPEN_MENU = ".site-menu:popover-open";
/** The first visible inline text: of block `id`, or on screen. */
const firstText = (doc: Document, id?: string) => {
  const seen = id ? null : seenCanvas(doc.defaultView!);
  const menu = id ? null : doc.querySelector(OPEN_MENU); // it covers the page
  return [...(menu ?? doc).querySelectorAll<HTMLElement>(`${id ? `[data-puck-component="${CSS.escape(id)}"] ` : ""}[data-puck-overlay-portal][contenteditable]`)].find((el) => {
    const box = el.getBoundingClientRect();
    return el.offsetWidth > 1 && el.checkVisibility({ visibilityProperty: true }) && (!seen || (box.top * seen.zoom >= seen.top && box.bottom * seen.zoom <= seen.bottom));
  });
};

/** « Texte »: no frame, no carousel, no sidebar; the caret in the first text of block `id` (else of the screen). */
export function useEditText() {
  const { setPending, setTool } = useStylePreview();
  const getPuck = useGetPuck();
  return useCallback((id?: string) => {
    const doc = canvas();
    if (!doc) return;
    // Before looking for the text: dropping a preview can replace it.
    flushSync(() => {
      setPending(null);
      setTool("text");
    });
    showSidebars(getPuck(), { left: false, right: false });
    const text = firstText(doc, id);
    if (!text) return;
    // Puck only turns a text editable under the mouse or the focus.
    text.contentEditable = "plaintext-only";
    doc.defaultView!.focus();
    text.focus();
    const caret = doc.getSelection();
    caret?.selectAllChildren(text);
    caret?.collapseToEnd();
  }, [getPuck, setPending, setTool]);
}

/** Puck selects the block of any click (texts included), and its undo brings back the selection and the sidebars of the time. */
export function useToolGate() {
  const { tool, setClosed } = useStylePreview();
  const getPuck = useGetPuck();
  const selected = usePuck((s) => s.appState.ui.itemSelector);
  const left = usePuck((s) => s.appState.ui.leftSideBarVisible);
  const right = usePuck((s) => s.appState.ui.rightSideBarVisible);
  const index = usePuck((s) => s.history.index);
  const last = useRef({ index, ui: { itemSelector: selected, leftSideBarVisible: left, rightSideBarVisible: right } });

  useLayoutEffect(() => {
    const travelled = index !== last.current.index;
    const ui = { ...(travelled ? last.current.ui : { itemSelector: selected, leftSideBarVisible: left, rightSideBarVisible: right }), ...(tool !== "select" && { itemSelector: null }) };
    last.current = { index, ui };
    if (ui.itemSelector !== selected || ui.leftSideBarVisible !== left || ui.rightSideBarVisible !== right) getPuck().dispatch({ type: "setUi", ui });
  }, [tool, selected, left, right, index, getPuck]);
  useEffect(() => { if (tool !== "select") setClosed(null); }, [tool, setClosed]);
}

/** Marks the canvas with the tool (globals.css: no outline, no text under the pointer) and the motion being previewed. */
export const CanvasFrame: Overrides["iframe"] = function CanvasFrame({ children, document: doc }) {
  const { tool, pending } = useStylePreview();
  const motion = pending?.page.motion;
  const getPuck = useGetPuck();
  const { open } = useImageEdit();
  useLayoutEffect(() => {
    if (!doc) return;
    doc.documentElement.setAttribute("data-tool", tool);
    if (tool !== "text") (doc.activeElement as HTMLElement | null)?.closest<HTMLElement>("[data-puck-overlay-portal][contenteditable]")?.blur();
  }, [doc, tool]);
  // The pointer never reaches a link of the page being edited, the keyboard does: Enter on one would replace the canvas.
  useEffect(() => {
    if (!doc) return;
    const stay = (e: Event) => { if ((e.target as Element).closest?.("a[href]")) e.preventDefault(); };
    doc.addEventListener("click", stay, true);
    return () => doc.removeEventListener("click", stay, true);
  }, [doc]);
  // A photo of a block opens « Changer l'image », in any tool. Item controls, the burger and texts keep their own clicks; Puck still selects.
  useEffect(() => {
    if (!doc) return;
    const pick = (e: MouseEvent) => {
      // Puck's overlay sits over the block: the photo is found by position.
      const img = doc.elementsFromPoint(e.clientX, e.clientY).find((el): el is HTMLImageElement => el instanceof (doc.defaultView as typeof window).HTMLImageElement && !!el.closest("[data-puck-component]"));
      const block = img?.closest<HTMLElement>("[data-puck-component]");
      if (!img || !block || (e.target as Element).closest?.("[data-editor-control], .site-menu, .site-burger, [contenteditable], [data-style-bar], [data-block-choice]")) return;
      const props = getPuck().getItemById(block.getAttribute("data-puck-component")!)?.props;
      const src = img.getAttribute("src");
      if (!props || !src) return;
      const n = [...block.querySelectorAll("img")].filter((x) => x.getAttribute("src") === src).indexOf(img);
      const hit = findImageProp(props, src, n) ?? findImageProp(props, src, 0);
      if (!hit) return;
      e.preventDefault();
      open({ id: block.getAttribute("data-puck-component")!, ...hit, src, alt: hit.altPath ? String(getPath(props, hit.altPath) ?? "") : "" });
    };
    doc.addEventListener("click", pick, true);
    return () => doc.removeEventListener("click", pick, true);
  }, [doc, getPuck, open]);
  useLayoutEffect(() => {
    if (!doc || !motion) return;
    doc.documentElement.setAttribute("data-motion-preview", motion);
    return () => { doc.documentElement.removeAttribute("data-motion-preview"); };
  }, [doc, motion]);
  return <>{children}</>;
};

/** A pick in Puck's section list is explicit too: it turns « Sélection » on. */
export const Outline: Overrides["outline"] = function Outline({ children }) {
  const { setTool } = useStylePreview();
  return <div onClickCapture={() => setTool("select")}>{children}</div>;
};

export function showSidebars(puck: Pick<PuckApi, "dispatch">, { left, right }: { left?: boolean; right?: boolean }) {
  puck.dispatch({
    type: "setUi",
    ui: { ...(left !== undefined && { leftSideBarVisible: left }), ...(right !== undefined && { rightSideBarVisible: right }) },
  });
}

/** « Texte », at the frame's corner: above the block, else under it, else in it; never under the carousel. */
function Choice({ id }: { id: string }) {
  const { closed, pos } = useStylePreview();
  const editText = useEditText();
  const ref = useRef<HTMLDivElement>(null);
  const [hasText, setHasText] = useState(false);

  useLayoutEffect(() => {
    const el = ref.current!, win = el.ownerDocument.defaultView!, overlay = el.closest<HTMLElement>("[data-puck-overlay]");
    if (!overlay || !win.frameElement) return;
    setHasText(!!firstText(el.ownerDocument, id));
    const place = () => {
      const seen = seenCanvas(win), z = seen.zoom, box = overlay.getBoundingClientRect(), panel = overlay.querySelector("[data-style-bar]")?.getBoundingClientRect();
      el.style.transform = `scale(${1 / z})`;
      el.style.visibility = box.bottom * z <= seen.top || box.top * z >= seen.bottom ? "hidden" : "";
      const h = el.offsetHeight, x = box.right * z - el.offsetWidth - GAP, inside = Math.max(seen.top, box.top * z) + GAP;
      const free = (y: number) =>
        y >= seen.top + GAP && y + h <= seen.bottom - GAP &&
        !(panel && y < panel.bottom * z && y + h > panel.top * z && x < panel.right * z && x + el.offsetWidth > panel.left * z);
      moveTo(el, x, [box.top * z - h - GAP, box.bottom * z + GAP, inside].find(free) ?? inside);
    };
    place();
    const sized = new ResizeObserver(place);
    sized.observe(overlay);
    sized.observe(el);
    const panel = overlay.querySelector("[data-style-bar]");
    if (panel) sized.observe(panel);
    win.addEventListener("scroll", place, { passive: true });
    win.addEventListener("resize", place);
    win.parent.addEventListener("resize", place);
    win.parent.addEventListener("transitionend", place); // Puck animates its zoom
    return () => {
      sized.disconnect();
      win.removeEventListener("scroll", place);
      win.removeEventListener("resize", place);
      win.parent.removeEventListener("resize", place);
      win.parent.removeEventListener("transitionend", place);
    };
  }, [id, closed, pos, hasText]);

  return (
    <div ref={ref} data-block-choice="" onClick={(e) => e.stopPropagation()} className="pointer-events-none fixed origin-top-left cursor-default font-sans text-xs text-foreground">
      {hasText && (
        <div className={cn(tile, "rounded-xl")}>
          <button type="button" aria-label="Modifier le texte" title="Modifier le texte" onClick={() => editText(id)} className={cn(tool, "px-2.5")}>
            <TextCursorInput aria-hidden />Texte
          </button>
        </div>
      )}
    </div>
  );
}

function Selected({ id, type }: { id: string; type: string }) {
  const { tool, closed, setClosed } = useStylePreview();
  const ref = useRef<HTMLSpanElement>(null);
  const list = useContext(AllowedStyles);
  const fields = useMemo(() => {
    const allowed = list && new Set(list);
    return [...styleFields(type, allowed), ...pageFields(allowed)];
  }, [type, list]);

  useLayoutEffect(() => {
    const overlay = ref.current!.closest<HTMLElement>("[data-puck-overlay]");
    if (!overlay) return;
    overlay.style.zIndex = "30"; // above the page's own layers and the overlay of a hovered neighbour
    overlay.style.setProperty("--overlay-background", "transparent"); // Puck's hover tint would discolour the style being judged
    overlay.style.setProperty("--puck-color-azure-07", "var(--accent-cobalt)");
    return () => { for (const p of ["z-index", "--overlay-background", "--puck-color-azure-07"]) overlay.style.removeProperty(p); };
  }, [id]);
  useEffect(() => { if (closed !== id) setClosed(null); }, [closed, id, setClosed]);
  // Not for a text's click, which selects for an instant (useToolGate).
  useEffect(() => { if (tool === "select") ref.current!.ownerDocument.querySelector<HTMLElement>(OPEN_MENU)?.hidePopover(); }, [tool, id]);

  return (
    <>
      <span ref={ref} hidden />
      {closed !== id && <Panel><Carousel id={id} type={type} fields={fields} /></Panel>}
      <Choice id={id} />
    </>
  );
}

export const BlockOverlay: Overrides["componentOverlay"] = function BlockOverlay({ children, componentId, componentType, isSelected }) {
  return (
    <>
      {children}
      {isSelected && <Selected key={componentId} id={componentId} type={componentType} />}
    </>
  );
};
