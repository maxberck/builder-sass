"use client";

// Style carousel of the selected block, in a floating panel. An unconfirmed style lives in this React context only, never in Puck's data: publishing,
// page switching, kept drafts, undo and the unsaved-edits warning cannot see it. « Appliquer » writes it as one undoable change.
// The canvas tool (`Tool`) lives here too.
import { createUsePuck, useGetPuck, type Config, type RootConfig } from "@measured/puck";
import { Check, ChevronLeft, ChevronRight, GripVertical, RotateCcw, X } from "lucide-react";
import {
  createContext, createElement, memo, startTransition, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState,
  type ComponentType, type CSSProperties, type PointerEvent, type ReactNode,
} from "react";
import { focus } from "@/components/landing/ui";
import { BandPreviewContent } from "./bandPreview";
import { updateProps, updateRoot } from "@/components/puck-blocks/editing";
import { siteOrnaments } from "@/components/puck-blocks/tokens/motion";
import { themeStyle } from "@/components/puck-blocks/tokens/themes";
import { puckConfig, type RootProps } from "@/config/puck.config";
import { cn } from "@/lib/utils";
import { ROOT_STYLE_PROPS, STYLE_PROPS } from "@/lib/style-keys";
import { styleFields, type StyleField } from "./styles";

type Props = Record<string, unknown>;
/** `props` of block `id`; `page`: root props. */
type Pending = { id: string; props: Record<string, string>; page: Record<string, string> } | null;
/** What the canvas reacts to: nothing (until asked), picking a block, or typing in the texts. */
export type Tool = "none" | "select" | "text";

/** Where the user dropped the panel, in screen px from the canvas' top left corner. Null: placed clear of the block. */
type Pos = { x: number; y: number } | null;
type State = {
  tool: Tool; setTool: (t: Tool) => void;
  pending: Pending; setPending: (p: Pending) => void;
  /** Block whose carousel was closed, until another one is selected. */
  closed: string | null; setClosed: (id: string | null) => void;
  pos: Pos; setPos: (p: Pos) => void;
};

const noop = () => {};
const Preview = createContext<State>({ tool: "none", setTool: noop, pending: null, setPending: noop, closed: null, setClosed: noop, pos: null, setPos: noop });
export const useStylePreview = () => useContext(Preview);

/** Its state re-renders the previewed block and the carousel only: `children` (Puck) keeps its identity. */
export function StylePreview({ children }: { children: ReactNode }) {
  const [tool, setTool] = useState<Tool>("none");
  const [pending, setPending] = useState<Pending>(null);
  const [closed, setClosed] = useState<string | null>(null);
  const [pos, setPos] = useState<Pos>(null);
  return <Preview value={useMemo(() => ({ tool, setTool, pending, setPending, closed, setClosed, pos, setPos }), [tool, pending, closed, pos])}>{children}</Preview>;
}

/** Editor copy of the block configs: a block being previewed renders with its unconfirmed style; the sidebar names its styles as
 *  the carousel does, after their aesthetic (the blocks' own option labels describe the layouts to developers). */
export const previewable = <C extends Config["components"]>(components: C): C =>
  Object.fromEntries(
    Object.entries(components).map(([type, c]) => {
      const styles = styleFields(type);
      if (!styles.length) return [type, c];
      const Block = c.render as ComponentType<Props>;
      const render = function Previewed(props: Props) {
        const { pending } = useStylePreview();
        return <Block {...props} {...(pending && pending.id === props.id ? pending.props : null)} />;
      };
      const fields = Object.fromEntries(
        styles.map(({ prop, options }) => [
          prop,
          { ...c.fields![prop], options: options.map((o) => ({ value: o.value, label: o.aesthetic ? `${o.aesthetic} · ${o.name}` : o.name })) },
        ]),
      );
      return [type, { ...c, fields: { ...c.fields, ...fields }, render }];
    }),
  ) as C;

/** Same for the page: an unconfirmed theme or motion. */
export const previewableRoot = <R extends RootConfig>(root: R): R => {
  const Page = root.render as ComponentType<Props>;
  const PreviewedPage = (props: Props) => <Page {...props} {...useStylePreview().pending?.page} />;
  return { ...root, render: (props: Props) => <PreviewedPage {...props} /> };
};

/** Style keys the signed-in user may pick (`null`: admin, everything). Provided by EditorClient from the server's allowedStyles(). */
export const AllowedStyles = createContext<string[] | null>(null);

/** The sidebar's selects offer the same styles as the carousel. A block's current style is in the set (it comes from the site). */
export function restrictStyles<C extends Config["components"], R extends RootConfig>(components: C, root: R, allowed: ReadonlySet<string>): { components: C; root: R } {
  const cut = (type: string, fields: Record<string, unknown> | undefined) =>
    fields && Object.fromEntries(Object.entries(fields).map(([prop, f]) => {
      const options = (f as { options?: { value: unknown }[] }).options;
      const styled = options && ([...STYLE_PROPS, ...ROOT_STYLE_PROPS] as string[]).includes(prop);
      return [prop, styled ? { ...(f as object), options: options.filter((o) => allowed.has(`${type}.${prop}.${String(o.value)}`)) } : f];
    }));
  return {
    components: Object.fromEntries(Object.entries(components).map(([t, c]) => [t, { ...c, fields: cut(t, c.fields) }])) as C,
    root: { ...root, fields: cut("root", root.fields) } as R,
  };
}

export const usePuck = createUsePuck();
/** The preview slides in its frame against the travel and the pointer (CARD and Stage set the variables). */
const INNER = { transform: "translate(calc((var(--d) * var(--w) * -0.04 - var(--mx, 0) * 6px) * var(--m)), calc(var(--my, 0) * var(--m) * -4px))" } as CSSProperties;

/** `side`: cards shown whole on each side of the centred one. */
type Size = { width: number; height: number; step: number; side: number };
/** Card width that fits the panel with a neighbour on each side, and half the height of the seen canvas. */
const cardWidth = (panel: number, seen: number) => Math.round(Math.max(120, Math.min(232, panel / 2.4, (seen / 2 - 120) / 0.625)));
/** Cards on each side of the centred one that hold a live preview. */
const NEAR = 3;

/** The block itself, in the canvas' own viewport (so breakpoints match; 1024 px at most, so text stays readable), scaled
 *  down; a block shorter than the frame is centred, a thin one (a navbar) is also laid out narrower, so it stays visible. */
// `play`: shows the motion's entrance.
const Thumb = memo(function Thumb({ type, props, root, near, size, play }: { type: string; props: Props; root: RootProps; near: boolean; size: Size; play: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  useLayoutEffect(() => {
    if (near) setWidth((w) => w || Math.min(1024, ref.current!.ownerDocument.documentElement.clientWidth));
  }, [near]);
  const content = useRef<HTMLDivElement>(null);
  const [short, setShort] = useState(false);
  const ratio = size.height / size.width;
  useLayoutEffect(() => {
    // 0: a fixed block (Navbar `rail`) fills the frame.
    const height = content.current?.offsetHeight ?? 0;
    if (short || !height || height >= width * ratio) return;
    setShort(true);
    if (height <= width / 8) setWidth(Math.max(520, width * 0.625));
  }, [width, short, ratio]);
  const scale = width ? size.width / width : 1;
  return (
    // Mat in the site's own colours, a shade off its background: a thin block stands out without a grey box.
    <div
      ref={ref}
      inert
      aria-hidden
      className="pointer-events-none relative overflow-hidden rounded-xl bg-[color-mix(in_oklab,var(--foreground)_6%,var(--background))]"
      style={{ ...themeStyle(root.theme), width: size.width, height: size.height }}
    >
      {near && width > 0 && (
        <div className="absolute inset-0" style={INNER}>
          <div
            className={cn("site-theme absolute left-0 overflow-hidden bg-background text-foreground", short ? "top-1/2 origin-left -translate-y-1/2" : "top-0 origin-top-left")}
            style={{ width, height: short ? undefined : size.height / scale, transform: `scale(${scale})` }}
            data-ornaments={siteOrnaments(root.ornaments) === "none" ? "none" : undefined}
            data-editing=""
            data-motion-preview={play ? root.motion : undefined}
          >
            {/* Editing without an id: plain lists, no item controls. */}
            <div ref={content} data-motion-target="">
              {createElement((puckConfig.components as unknown as Record<string, { render: ComponentType<Props> }>)[type].render, {
                // A slot holds raw nodes here, not Puck's component: Band shows static children instead (never Puck's data).
                ...props, ...(type === "Band" ? { content: BandPreviewContent } : null), id: undefined, puck: { isEditing: true },
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
});

/** A bento tile: every floating surface of the editor's canvas. */
export const tile = "pointer-events-auto rounded-2xl border border-foreground/10 bg-background shadow-[0_1px_2px_rgb(0_0_0/0.08),0_10px_24px_-10px_rgb(0_0_0/0.35)]";
export const tool = `inline-flex h-8 min-w-8 items-center justify-center gap-1.5 rounded-xl transition-colors hover:bg-muted disabled:pointer-events-none disabled:text-foreground/25 [&_svg]:size-4 ${focus} focus-visible:-outline-offset-2`;

// 3D stage. The scroller's offset is the only input: `--p` (cards scrolled, written on scroll) against each card's `--i`.
// `--d`: cards from the centre, -3 to 3; `--a`: its absolute value; `--m`: 0 with reduced motion (no turn, no parallax).
const CARD = {
  "--d": "clamp(-3, var(--i) - var(--p, 0), 3)",
  "--a": "max(var(--d), -1 * var(--d))",
  zIndex: "calc(100 - 10 * var(--a))",
  opacity: "clamp(0, var(--side) + 1 - var(--a), 1)",
  transform:
    "translateX(calc(clamp(-1, var(--d), 1) * var(--w) * 0.22)) translateZ(calc(var(--a) * var(--w) * -0.34)) rotateY(calc(clamp(-1, var(--d), 1) * var(--m) * -32deg))",
} as CSSProperties;
type StageProps = {
  type: string; motion: boolean; options: StyleField["options"]; thumbs: { props: Props; root: RootProps }[]; at: number; saved: string; size: Size; show: (v: string) => void;
};

function Stage({ type, motion, options, thumbs, at, saved, size, show }: StageProps) {
  const list = useRef<HTMLUListElement>(null);
  const [center, setCenter] = useState(at);
  // Only a scroll the user started previews the card it stops on (not a resize, a focus or `scrollTo`).
  const browsing = useRef(false);
  const drag = useRef<{ x: number; left: number; moved: boolean; down: boolean }>({ x: 0, left: 0, moved: false, down: false });
  const placed = useRef(0);

  const goTo = (i: number) => {
    const ul = list.current!, calm = ul.ownerDocument.defaultView!.matchMedia("(prefers-reduced-motion: reduce)").matches;
    browsing.current = false;
    ul.scrollTo({ left: i * size.step, behavior: calm || placed.current !== size.step ? "instant" : "smooth" });
    placed.current = size.step;
  };
  useLayoutEffect(() => {
    goTo(at);
    list.current!.style.setProperty("--p", String(list.current!.scrollLeft / size.step));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [at, size]);

  const nearest = () => Math.max(0, Math.min(options.length - 1, Math.round(list.current!.scrollLeft / size.step)));
  const settle = () => {
    if (!browsing.current || drag.current.down) return;
    const i = nearest();
    goTo(i);
    if (i !== at) show(options[i].value);
  };
  const release = () => {
    if (!drag.current.down) return;
    drag.current.down = false;
    if (drag.current.moved) settle();
  };

  return (
    <ul
      ref={list}
      data-style-stage=""
      onScroll={() => {
        list.current!.style.setProperty("--p", String(list.current!.scrollLeft / size.step));
        const i = nearest();
        if (i !== center) startTransition(() => setCenter(i));
      }}
      onScrollEnd={settle}
      onWheel={(e) => { if (e.deltaX || e.shiftKey) browsing.current = true; }}
      onTouchMove={() => { browsing.current = true; }}
      onKeyDown={(e) => {
        const to = at + (e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0);
        if (to === at) return;
        e.preventDefault();
        if (!options[to]) return;
        show(options[to].value);
        list.current!.children[to].querySelector("button")!.focus({ preventScroll: true });
      }}
      // Mouse and pen; touch and trackpads scroll natively.
      onPointerDown={(e) => {
        if (e.pointerType === "touch" || e.button) return;
        drag.current = { x: e.clientX, left: list.current!.scrollLeft, moved: false, down: true };
      }}
      onPointerMove={(e) => {
        const ul = list.current!, d = drag.current, box = ul.getBoundingClientRect();
        if (e.pointerType !== "touch") {
          ul.style.setProperty("--mx", String((e.clientX - box.left) / box.width - 0.5));
          ul.style.setProperty("--my", String((e.clientY - box.top) / box.height - 0.5));
        }
        if (!d.down) return;
        if (!(e.buttons & 1)) return release();
        if (!d.moved && Math.abs(e.clientX - d.x) < 5) return;
        if (!d.moved) ul.setPointerCapture(e.pointerId);
        d.moved = browsing.current = true;
        // Iframe px are zoomed, the panel is not.
        ul.scrollTo({ left: d.left - (e.clientX - d.x) * (ul.offsetWidth / box.width), behavior: "instant" });
      }}
      onPointerUp={release}
      onPointerCancel={release}
      onPointerLeave={() => { list.current!.style.removeProperty("--mx"); list.current!.style.removeProperty("--my"); }}
      onClickCapture={(e) => {
        if (!drag.current.moved) return;
        drag.current.moved = false;
        e.stopPropagation();
        e.preventDefault();
      }}
      className="pointer-events-none relative flex cursor-grab touch-manipulation overflow-x-auto overflow-y-hidden overscroll-x-contain mask-[linear-gradient(90deg,transparent,#000_2%,#000_98%,transparent)] py-5 select-none [--m:1] [scrollbar-width:none] active:cursor-grabbing motion-safe:transition-[perspective-origin] motion-safe:duration-200 motion-reduce:[--m:0]"
      style={{
        "--w": `${size.width}px`,
        "--side": size.side,
        paddingInline: `calc(50% - ${size.step / 2}px)`,
        perspective: 900,
        perspectiveOrigin: "calc(50% + var(--mx, 0) * var(--m) * 24%) calc(50% + var(--my, 0) * var(--m) * 36%)",
      } as CSSProperties}
    >
      {options.map((o, i) => (
        <li key={o.value} aria-posinset={i + 1} aria-setsize={options.length} className="relative flex shrink-0 justify-center" style={{ "--i": i, width: size.step, ...CARD } as CSSProperties}>
          {/* Only the cards catch the pointer: the block stays clickable between them. */}
          <div className={cn(tile, "relative shrink-0 p-1.5 pb-7 has-aria-pressed:ring-2 has-aria-pressed:ring-cobalt", Math.abs(i - center) > size.side && "pointer-events-none")}>
            <Thumb type={type} {...thumbs[i]} near={Math.abs(i - center) <= NEAR} size={size} play={motion && i === at} />
            {/* Sibling of the thumbnail: a block holds buttons and forms, which a button may not. */}
            <button
              type="button"
              aria-pressed={i === at}
              tabIndex={i === at ? 0 : -1}
              aria-label={o.value === saved ? `${o.name} (actuel)` : o.name}
              title={`${o.aesthetic ? `${o.aesthetic} · ` : ""}${o.name}${o.value === saved ? " (actuel)" : ""}`}
              onClick={() => (i === at ? goTo(i) : show(o.value))}
              className="group absolute inset-0 flex cursor-[inherit] items-end rounded-2xl outline-2 outline-offset-2 outline-transparent focus-visible:outline-cobalt"
            >
              <span className={cn("flex h-7 w-full items-center gap-1.5 px-3 text-muted-foreground group-hover:text-foreground group-aria-pressed:font-medium group-aria-pressed:text-foreground", i === center ? "justify-center" : i > center && "justify-end")}>
                {o.value === saved && <span className="size-1.5 shrink-0 rounded-full bg-cobalt" />}
                <span className="truncate">{o.name}</span>
              </span>
            </button>
          </div>
        </li>
      ))}
    </ul>
  );
}

const TABS = ["Style", "Thème", "Couleur", "Motion"];

export function Carousel({ id, type, fields }: { id: string; type: string; fields: StyleField[] }) {
  const { pending, setPending, setClosed } = useStylePreview();
  const getPuck = useGetPuck();
  const [tab, setTab] = useState(0);
  const { prop, options, page } = fields[tab];
  // Snapshot: thumbnails must not re-render on every keystroke.
  const [{ base, root }] = useState(() => {
    const { getItemById, appState } = getPuck();
    const defaults = (puckConfig.components as Record<string, { defaultProps?: Props }>)[type].defaultProps;
    return { base: { ...defaults, ...getItemById(id)?.props } as Props, root: (appState.data.root.props ?? {}) as RootProps };
  });
  const savedKey = usePuck((s) => {
    const block: Props = { ...s.config.components[type]?.defaultProps, ...s.getItemById(id)?.props };
    const page = s.appState.data.root.props as Props | undefined;
    return fields.map((f) => f.options.find((o) => o.value === (f.page ? page : block)?.[f.prop])?.value ?? f.options[0].value).join();
  });
  // Desktop / tablet / phone canvas: thumbnails follow, the preview stays.
  const viewport = usePuck((s) => s.appState.ui.viewports.current.width);
  const saved = savedKey.split(",");
  const chosen = pending?.id === id ? pending : { props: {}, page: {} };
  const side = page ? "page" : "props";
  const value = (chosen[side] as Record<string, string>)[prop] ?? saved[tab];
  const at = options.findIndex((o) => o.value === value);
  const dirty = pending?.id === id;

  // Deselected, applied, undone, or changed in the sidebar: the preview is over.
  useEffect(() => () => setPending(null), [savedKey, setPending]);

  const show = (v: string) => {
    const props: Record<string, string> = { ...chosen[side], [prop]: v };
    if (v === saved[tab]) delete props[prop];
    const next = { id, props: chosen.props, page: chosen.page, [side]: props };
    setPending(Object.keys({ ...next.props, ...next.page }).length ? next : null);
  };
  // One undo step: Puck groups both.
  const apply = () => {
    if (Object.keys(chosen.props).length) updateProps(getPuck(), id, () => chosen.props);
    if (Object.keys(chosen.page).length) updateRoot(getPuck(), chosen.page);
  };

  const panel = useRef<HTMLDivElement>(null);
  const [[width, sides], setFit] = useState([232, 2]);
  const size = useMemo(() => ({ width, side: sides, height: Math.round(width * 0.625), step: Math.round(width * 0.47) }), [width, sides]);
  useLayoutEffect(() => {
    const el = panel.current!, win = el.ownerDocument.defaultView!;
    const fit = () => {
      const seen = seenCanvas(win);
      const w = cardWidth(el.offsetWidth, seen.bottom - seen.top), s = el.offsetWidth >= w * 3 ? 2 : 1;
      setFit((f) => (f[0] === w && f[1] === s ? f : [w, s]));
    };
    fit();
    const resized = new ResizeObserver(fit);
    resized.observe(el);
    resized.observe(el.ownerDocument.documentElement);
    win.addEventListener("resize", fit);
    return () => { resized.disconnect(); win.removeEventListener("resize", fit); };
  }, []);

  // What every thumbnail shares: the saved values, and the ones chosen in the other tabs.
  const now = (p?: true) => Object.fromEntries(fields.flatMap((f, i) => (f.page === p ? [[f.prop, saved[i]]] : [])));
  const shared = JSON.stringify([{ ...now(), ...chosen.props }, { ...now(true), ...chosen.page }].map((p) => ({ ...p, [prop]: undefined })));
  const thumbs = useMemo(() => {
    const [props, rootProps] = JSON.parse(shared) as [Props, Props];
    const shownBlock = { ...base, ...props }, shownRoot = { ...root, ...rootProps };
    return options.map((o) => ({
      props: page ? shownBlock : { ...shownBlock, [prop]: o.value },
      root: (page ? { ...shownRoot, [prop]: o.value } : shownRoot) as RootProps,
    }));
  }, [base, root, options, prop, page, shared]);

  return (
    <div
      ref={panel}
      role="group"
      aria-label="Styles de la section"
      onKeyDown={(e) => {
        if (e.key !== "Escape" || !dirty) return;
        e.stopPropagation();
        setPending(null);
      }}
    >
      <Stage
        key={`${prop}:${viewport}`}
        {...{ type, options, thumbs, at, show }}
        motion={prop === "motion"}
        saved={saved[tab]}
        size={size}
      />
      <div className={cn(tile, "mx-auto flex w-fit max-w-full flex-wrap items-center justify-center gap-0.5 p-1")}>
        <div className="flex flex-wrap items-center justify-center gap-0.5">
          <Handle />
          {TABS.map((name) => {
            const i = fields.findIndex((f) => f.tab === name);
            if (i < 0 && name === "Style") return null;
            return (
              <button
                key={name}
                type="button"
                aria-pressed={i === tab}
                disabled={i < 0}
                title={i < 0 ? "Cette section suit les couleurs du thème" : fields[i].page ? "Pour toute la page" : "Pour cette section"}
                onClick={() => setTab(i)}
                className={cn(tool, "px-2.5 text-muted-foreground aria-pressed:bg-muted aria-pressed:text-foreground")}
              >
                {name}
              </button>
            );
          })}
          {page && <span className="px-1.5 font-mono text-[10px] text-muted-foreground">toute la page</span>}
        </div>
        <div className="flex gap-0.5">
          <button type="button" aria-label="Précédent" title="Précédent" disabled={at === 0} onClick={() => show(options[at - 1].value)} className={tool}>
            <ChevronLeft aria-hidden />
          </button>
          <button type="button" aria-label="Suivant" title="Suivant" disabled={at === options.length - 1} onClick={() => show(options[at + 1].value)} className={tool}>
            <ChevronRight aria-hidden />
          </button>
          <button type="button" aria-label="Annuler l’aperçu" title="Annuler l’aperçu" disabled={!dirty} onClick={() => setPending(null)} className={tool}>
            <RotateCcw aria-hidden />
          </button>
          <button type="button" aria-label="Appliquer" title="Appliquer" disabled={!dirty} onClick={apply} className={cn(tool, "bg-cobalt text-white hover:bg-foreground disabled:bg-muted")}>
            <Check aria-hidden />
          </button>
          <button type="button" aria-label="Fermer les styles" title="Fermer les styles" onClick={() => setClosed(id)} className={tool}>
            <X aria-hidden />
          </button>
        </div>
      </div>
      <p role="status" className="sr-only">{dirty ? `Aperçu : ${options[at]?.name}. Non appliqué.` : ""}</p>
    </div>
  );
}

/** The part of the canvas the user sees, in screen px from the canvas' top left corner (it is zoomed from outside the iframe).
 *  It ends above the Navbar's bottom bar (`dock`), so the carousel and the frame's button never cover it. */
export function seenCanvas(win: Window) {
  const frame = win.frameElement as HTMLElement;
  const f = frame.getBoundingClientRect();
  const zoom = f.width / frame.offsetWidth || 1;
  const out = frame.ownerDocument.defaultView!;
  const seen = { left: 0, top: 0, right: win.document.documentElement.clientWidth * zoom, bottom: f.height };
  const cut = (r: { left: number; top: number; right: number; bottom: number }) => {
    seen.left = Math.max(seen.left, r.left - f.left);
    seen.top = Math.max(seen.top, r.top - f.top);
    seen.right = Math.min(seen.right, r.right - f.left);
    seen.bottom = Math.min(seen.bottom, r.bottom - f.top);
  };
  cut({ left: 0, top: 0, right: out.innerWidth, bottom: out.innerHeight });
  for (let p = frame.parentElement; p; p = p.parentElement) if (out.getComputedStyle(p).overflow !== "visible") cut(p.getBoundingClientRect());
  const dock = win.document.querySelector("[data-puck-component] .site-dock-bar");
  if (dock) seen.bottom = Math.min(seen.bottom, dock.getBoundingClientRect().top * zoom);
  return { ...seen, zoom };
}

export const GAP = 8;

/** Moves the panel, kept whole inside the seen canvas. Written to the DOM: no second render. */
export function moveTo(bar: HTMLElement, x: number, y: number) {
  const seen = seenCanvas(bar.ownerDocument.defaultView!);
  // The panel is scaled back to screen size: its layout px are screen px.
  const left = Math.max(seen.left + GAP, Math.min(x, seen.right - bar.offsetWidth - GAP));
  const top = Math.max(seen.top + GAP, Math.min(y, seen.bottom - bar.offsetHeight - GAP));
  bar.style.left = `${left / seen.zoom}px`;
  bar.style.top = `${top / seen.zoom}px`;
  return { x: left, y: top };
}

function Handle() {
  const { setPos } = useStylePreview();
  const from = useRef<{ x: number; y: number; px: number; py: number } | null>(null);
  const at = (e: { currentTarget: HTMLElement }) => {
    const bar = e.currentTarget.closest<HTMLElement>("[data-style-bar]")!, box = bar.getBoundingClientRect();
    const { zoom } = seenCanvas(bar.ownerDocument.defaultView!);
    return { bar, zoom, x: box.left * zoom, y: box.top * zoom };
  };
  const drag = (e: PointerEvent<HTMLButtonElement>) => {
    const { bar, zoom } = at(e), f = from.current!;
    return moveTo(bar, f.x + (e.clientX - f.px) * zoom, f.y + (e.clientY - f.py) * zoom);
  };
  return (
    <button
      type="button"
      aria-label="Déplacer le panneau"
      title="Glisser pour déplacer, double-clic pour remettre en place"
      onDoubleClick={() => setPos(null)}
      onPointerDown={(e) => {
        if (e.button) return;
        const { x, y } = at(e);
        e.currentTarget.setPointerCapture(e.pointerId);
        from.current = { x, y, px: e.clientX, py: e.clientY };
      }}
      onPointerMove={(e) => { if (from.current) drag(e); }}
      // Also the end of every pointerup and pointercancel.
      onLostPointerCapture={(e) => {
        const f = from.current!, end = at(e);
        from.current = null;
        if (end.x !== f.x || end.y !== f.y) setPos({ x: end.x, y: end.y });
      }}
      onKeyDown={(e) => {
        if (e.key === "Home") return setPos(null);
        const by = { ArrowLeft: [-24, 0], ArrowRight: [24, 0], ArrowUp: [0, -24], ArrowDown: [0, 24] }[e.key];
        if (!by) return;
        e.preventDefault();
        const { bar, x, y } = at(e);
        setPos(moveTo(bar, x + by[0], y + by[1]));
      }}
      className={cn(tool, "cursor-grab touch-none select-none active:cursor-grabbing")}
    >
      <GripVertical aria-hidden />
    </button>
  );
}

/** Floating panel: at the bottom of the canvas, or above a block it would cover there, until the user drops it somewhere. */
export function Panel({ children }: { children: ReactNode }) {
  const bar = useRef<HTMLDivElement>(null);
  const auto = useRef<Pos>(null);
  const { pos } = useStylePreview();

  useLayoutEffect(() => {
    const b = bar.current!, win = b.ownerDocument.defaultView!;
    const overlay = b.closest<HTMLElement>("[data-puck-overlay]");
    if (!overlay || !win.frameElement) return;
    const place = () => {
      const seen = seenCanvas(win);
      b.style.width = `${Math.min(700, seen.right - seen.left - 2 * GAP)}px`;
      // The canvas is zoomed out from outside the iframe: scale back so the panel stays readable.
      b.style.transform = `scale(${1 / seen.zoom})`;
      return seen;
    };
    const beside = () => {
      const seen = place();
      const box = overlay.getBoundingClientRect(), z = seen.zoom, h = b.offsetHeight;
      // Not right under a short block: a taller style would grow behind the panel.
      const above = box.top * z - h - GAP, clear = box.bottom * z + GAP <= seen.bottom - h - GAP;
      const y = !clear && above >= seen.top ? above : seen.bottom;
      auto.current = moveTo(b, ((box.left + box.right) / 2) * z - b.offsetWidth / 2, y);
    };
    /** Kept where it is (a previewed style changes the block's height: the panel must not jump), inside the canvas. */
    const keep = () => {
      place();
      const p = pos ?? auto.current;
      if (p) moveTo(b, p.x, p.y);
    };
    const scrolled = () => {
      const p = b.getBoundingClientRect(), box = overlay.getBoundingClientRect();
      if (!pos && p.top < box.bottom && p.bottom > box.top) beside();
    };
    if (pos) keep();
    else beside();
    const out = win.parent, settled = () => (pos ? keep() : beside());
    const resized = new ResizeObserver(settled);
    resized.observe(b);
    // The page grows with the Navbar's bottom bar: a panel already at the bottom moves above it.
    const page = new ResizeObserver(keep);
    const site = b.ownerDocument.querySelector(".site-theme");
    if (site) page.observe(site, { box: "border-box" });
    win.addEventListener("scrollend", scrolled);
    win.addEventListener("resize", settled);
    out.addEventListener("resize", settled);
    out.addEventListener("scroll", keep, true);
    out.addEventListener("transitionend", keep); // Puck animates its zoom
    return () => {
      resized.disconnect();
      page.disconnect();
      win.removeEventListener("scrollend", scrolled);
      win.removeEventListener("resize", settled);
      out.removeEventListener("resize", settled);
      out.removeEventListener("scroll", keep, true);
      out.removeEventListener("transitionend", keep);
    };
  }, [pos]);
  return (
    <div
      ref={bar}
      onClick={(e) => e.stopPropagation()}
      className="pointer-events-none fixed origin-top-left cursor-default font-sans text-xs text-foreground"
      data-style-bar=""
    >
      {children}
    </div>
  );
}
