"use client";

// Style carousel above the selected block. An unconfirmed style lives in this React context only, never in Puck's data: publishing,
// page switching, kept drafts, undo and the unsaved-edits warning cannot see it. « Appliquer » writes it as one undoable change.
import { createUsePuck, useGetPuck, type Config, type Overrides } from "@measured/puck";
import { Check, ChevronLeft, ChevronRight, Palette, X } from "lucide-react";
import { createContext, createElement, memo, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState, type ComponentType, type ReactNode } from "react";
import { focus } from "@/components/landing/ui";
import { updateProps } from "@/components/puck-blocks/editing";
import { siteOrnaments } from "@/components/puck-blocks/motion";
import { themeStyle } from "@/components/puck-blocks/themes";
import { puckConfig, type RootProps } from "@/config/puck.config";
import { cn } from "@/lib/utils";
import { styleFields, type StyleField } from "./styles";

type Props = Record<string, unknown>;
type Pending = { id: string; props: Record<string, string> } | null;

const Preview = createContext<{ pending: Pending; setPending: (p: Pending) => void; open: boolean; setOpen: (o: boolean) => void }>({
  pending: null, setPending: () => {}, open: true, setOpen: () => {},
});
export const useStylePreview = () => useContext(Preview);

/** Its state re-renders the previewed block and the carousel only: `children` (Puck) keeps its identity. */
export function StylePreview({ children }: { children: ReactNode }) {
  const [pending, setPending] = useState<Pending>(null);
  const [open, setOpen] = useState(true);
  return <Preview value={useMemo(() => ({ pending, setPending, open, setOpen }), [pending, open])}>{children}</Preview>;
}

/** Editor copy of the block configs: a block being previewed renders with its unconfirmed style. */
export const previewable = <C extends Config["components"]>(components: C): C =>
  Object.fromEntries(
    Object.entries(components).map(([type, c]) => {
      if (!styleFields(type).length) return [type, c];
      const Block = c.render as ComponentType<Props>;
      const render = function Previewed(props: Props) {
        const { pending } = useStylePreview();
        return <Block {...props} {...(pending && pending.id === props.id ? pending.props : null)} />;
      };
      return [type, { ...c, render }];
    }),
  ) as C;

const usePuck = createUsePuck();
const THUMB = { width: 104, height: 52 };

/** The block itself, in the canvas' own viewport width (so breakpoints match), scaled down; a thin block (a navbar) is laid out
 *  narrower and centred, so it stays visible. Mounted once scrolled near. */
const Thumb = memo(function Thumb({ type, props, root }: { type: string; props: Props; root: RootProps }) {
  const ref = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  useEffect(() => {
    const el = ref.current!;
    const win = el.ownerDocument.defaultView as (Window & typeof globalThis) | null;
    if (!win) return;
    const seen = new win.IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        setWidth(win.document.documentElement.clientWidth);
        seen.disconnect();
      },
      { root: el.closest("ul"), rootMargin: "0px 240px" },
    );
    seen.observe(el);
    return () => seen.disconnect();
  }, []);
  const content = useRef<HTMLDivElement>(null);
  const [thin, setThin] = useState(false);
  useLayoutEffect(() => {
    // 0: a fixed block (Navbar `rail`) fills the frame.
    const height = content.current?.offsetHeight ?? 0;
    if (thin || !height || height > width / 8) return;
    setThin(true);
    setWidth(Math.max(520, width / 2));
  }, [width, thin]);
  const scale = width ? THUMB.width / width : 1;
  return (
    <div ref={ref} inert aria-hidden className="pointer-events-none relative overflow-hidden bg-muted" style={THUMB}>
      {width > 0 && (
        <div
          className={cn("site-theme absolute left-0 overflow-hidden bg-background text-foreground", thin ? "top-1/2 origin-left -translate-y-1/2" : "top-0 origin-top-left")}
          style={{ ...themeStyle(root.theme), width, height: thin ? undefined : THUMB.height / scale, transform: `scale(${scale})` }}
          data-ornaments={siteOrnaments(root.ornaments) === "none" ? "none" : undefined}
          data-editing=""
        >
          {/* Editing without an id: plain lists, no item controls. */}
          <div ref={content}>
            {createElement((puckConfig.components as unknown as Record<string, { render: ComponentType<Props> }>)[type].render, {
              ...props, id: undefined, puck: { isEditing: true },
            })}
          </div>
        </div>
      )}
    </div>
  );
});

const iconBtn = `grid size-7 shrink-0 place-items-center hover:bg-muted disabled:opacity-30 ${focus}`;

function Carousel({ id, type, fields }: { id: string; type: string; fields: StyleField[] }) {
  const { pending, setPending, open, setOpen } = useStylePreview();
  const getPuck = useGetPuck();
  const [tab, setTab] = useState(0);
  const { prop, options } = fields[tab];
  // Snapshot: thumbnails must not re-render on every keystroke.
  const [{ base, root }] = useState(() => {
    const { getItemById, appState } = getPuck();
    const defaults = (puckConfig.components as Record<string, { defaultProps?: Props }>)[type].defaultProps;
    return { base: { ...defaults, ...getItemById(id)?.props } as Props, root: (appState.data.root.props ?? {}) as RootProps };
  });
  const savedKey = usePuck((s) => {
    const p: Props = { ...s.config.components[type]?.defaultProps, ...s.getItemById(id)?.props };
    return fields.map((f) => f.options.find((o) => o.value === p[f.prop])?.value ?? f.options[0].value).join();
  });
  // Desktop / tablet / phone canvas: thumbnails follow, the preview stays.
  const viewport = usePuck((s) => s.appState.ui.viewports.current.width);
  const saved = savedKey.split(",");
  const chosen = pending?.id === id ? pending.props : {};
  const value = chosen[prop] ?? saved[tab];
  const at = options.findIndex((o) => o.value === value);
  const dirty = Object.keys(chosen).length > 0;

  // Deselected, applied, undone, or changed in the sidebar: the preview is over.
  useEffect(() => () => setPending(null), [savedKey, setPending]);

  const show = (v: string) => {
    const props = { ...chosen, [prop]: v };
    if (v === saved[tab]) delete props[prop];
    setPending(Object.keys(props).length ? { id, props } : null);
  };
  const apply = () => updateProps(getPuck(), id, () => chosen);

  const list = useRef<HTMLUListElement>(null);
  useEffect(() => {
    const ul = list.current;
    const li = ul?.children[at] as HTMLElement | undefined;
    if (!ul || !li) return;
    // Fires on observe, then when the canvas width changes.
    const resized = new ResizeObserver(() => { ul.scrollLeft = li.offsetLeft - (ul.clientWidth - li.clientWidth) / 2; });
    resized.observe(ul);
    return () => resized.disconnect();
  }, [at, prop, open, viewport]);

  const otherChosen = JSON.stringify({ ...chosen, [prop]: undefined });
  const thumbs = useMemo(
    () => options.map((o) => ({ ...base, ...(JSON.parse(otherChosen) as Props), [prop]: o.value })),
    [base, options, prop, otherChosen],
  );

  if (!open)
    return (
      <button type="button" aria-expanded={false} onClick={() => setOpen(true)} className={`flex h-8 items-center gap-1.5 border border-foreground bg-background px-2.5 ${focus}`}>
        <Palette className="size-3.5" aria-hidden /> Styles
      </button>
    );
  return (
    <div
      role="group"
      aria-label="Styles de la section"
      onKeyDown={(e) => {
        if (e.key !== "Escape" || !dirty) return;
        e.stopPropagation();
        setPending(null);
      }}
      className="flex max-w-full items-stretch border border-foreground bg-background"
    >
      {fields.length > 1 && (
        <div className="flex shrink-0 flex-col justify-center border-r border-border">
          {fields.map((f, i) => (
            <button key={f.prop} type="button" aria-pressed={i === tab} onClick={() => setTab(i)} className={`h-8 px-2 text-left text-muted-foreground aria-pressed:font-bold aria-pressed:text-foreground ${focus}`}>
              {f.tab}
            </button>
          ))}
        </div>
      )}
      <button type="button" aria-label="Style précédent" title="Style précédent" disabled={at === 0} onClick={() => show(options[at - 1].value)} className={cn(iconBtn, "h-auto")}>
        <ChevronLeft className="size-4" aria-hidden />
      </button>
      <ul ref={list} className="relative flex min-w-0 gap-1.5 overflow-x-auto overscroll-x-contain py-1.5 [scrollbar-width:none] motion-safe:scroll-smooth">
        {options.map((o, i) => (
          <li key={`${prop}:${o.value}:${viewport}`} className="relative shrink-0" style={{ width: THUMB.width + 2 }}>
            <div className="border border-border"><Thumb type={type} props={thumbs[i]} root={root} /></div>
            <p aria-hidden className={cn("flex items-center gap-1 px-1.5 leading-5", o.value === value && "font-bold")}>
              <span className="truncate">{o.name}</span>
              {o.value === saved[tab] && <Check className="size-3 shrink-0" />}
            </p>
            {/* Sibling of the thumbnail: a block holds buttons and forms, which a button may not. */}
            <button
              type="button"
              aria-pressed={o.value === value}
              aria-label={o.value === saved[tab] ? `${o.name} (style actuel)` : o.name}
              title={o.name}
              onClick={() => show(o.value)}
              className="absolute inset-0 outline-2 -outline-offset-2 outline-transparent hover:outline-foreground/40 focus-visible:outline-foreground aria-pressed:outline-foreground"
            />
          </li>
        ))}
      </ul>
      <button type="button" aria-label="Style suivant" title="Style suivant" disabled={at === options.length - 1} onClick={() => show(options[at + 1].value)} className={cn(iconBtn, "h-auto")}>
        <ChevronRight className="size-4" aria-hidden />
      </button>
      <div className="flex shrink-0 flex-col justify-center gap-1 border-l border-border px-1.5">
        <button type="button" disabled={!dirty} onClick={apply} className={`flex h-7 items-center gap-1 bg-foreground px-2 font-bold text-background disabled:opacity-30 ${focus} focus-visible:outline-foreground`}>
          <Check className="size-3.5" aria-hidden /> Appliquer
        </button>
        <button type="button" onClick={() => (dirty ? setPending(null) : setOpen(false))} className={`flex h-7 items-center gap-1 px-2 hover:bg-muted ${focus}`}>
          <X className="size-3.5" aria-hidden /> {dirty ? "Annuler" : "Réduire"}
        </button>
      </div>
      <p role="status" className="sr-only">{dirty ? `Aperçu : ${options[at]?.name}. Non appliqué.` : ""}</p>
    </div>
  );
}

/** Puts the bar above the block and keeps it on screen while the block scrolls; under the block when there is no room above. */
function Anchor({ children }: { children: ReactNode }) {
  const anchor = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  useStylePreview(); // re-render (and place again) when the bar or the block changes size
  // Every render (Puck re-renders the overlay on zoom and block resize). Written to the DOM: no second render.
  useLayoutEffect(() => {
    const a = anchor.current!, b = bar.current!, win = a.ownerDocument.defaultView;
    const overlay = a.closest<HTMLElement>("[data-puck-overlay]");
    const frame = win?.frameElement as HTMLElement | null;
    if (!win || !overlay) return;
    // The canvas is zoomed out from outside the iframe: scale back so the bar stays readable.
    const zoom = frame ? frame.getBoundingClientRect().width / frame.offsetWidth || 1 : 1;
    const height = (b.offsetHeight + 16) / zoom;
    const box = overlay.getBoundingClientRect();
    // A short block at the top of the page would disappear behind the bar.
    const below = box.top + win.scrollY < height && box.height < 2.5 * height;
    overlay.style.zIndex = "2"; // above the overlay of a hovered neighbour
    a.style.position = below ? "absolute" : "sticky";
    a.style.top = below ? "100%" : `${height}px`;
    a.style.width = "100%";
    b.style.inset = below ? `${8 / zoom}px auto auto ${8 / zoom}px` : `auto auto ${8 / zoom}px ${8 / zoom}px`;
    b.style.transform = `scale(${1 / zoom})`;
    b.style.transformOrigin = below ? "left top" : "left bottom";
    b.style.maxWidth = `min(720px, calc(${zoom * 100}% - 16px))`;
  });
  return (
    <div ref={anchor} className="h-0">
      <div ref={bar} onClick={(e) => e.stopPropagation()} className="pointer-events-auto absolute w-max cursor-default font-sans text-xs text-foreground shadow-md" data-style-bar="">
        {children}
      </div>
    </div>
  );
}

export const StyleOverlay: Overrides["componentOverlay"] = function StyleOverlay({ children, componentId, componentType, isSelected }) {
  const fields = useMemo(() => styleFields(componentType), [componentType]);
  return (
    <>
      {isSelected && fields.length > 0 && <Anchor><Carousel id={componentId} type={componentType} fields={fields} /></Anchor>}
      {children}
    </>
  );
};
