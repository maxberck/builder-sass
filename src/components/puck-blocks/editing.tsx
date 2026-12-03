"use client";

// Editor-only content editing for repeating items (dishes, hour rows, gallery images…).
// Opt in per block: `{puck?.isEditing && id && <ItemActions id={id} … />}` next to an item. Render it only while
// editing (public sites and /demo/* get no markup, and server renders never pass Puck's `puck` object to a client component).
// Plain-text inline editing is Puck's own `contentEditable: true` on text/textarea fields (plaintext-only paste,
// keys kept inside the field); a field opted into it must only be rendered as a node, never used as a string.
import { registerOverlayPortal, useGetPuck, type PuckApi } from "@measured/puck";
import { useEffect, useRef } from "react";
import { setPath, type PropPath } from "./image-props";

/** Props Puck injects into `render` (not fields): add to a block's props type to opt into ItemActions. */
export type Editable = { puck?: { isEditing?: boolean }; id?: string };

export const addItem =<T,>(list: T[], item: T, at = list.length): T[] => [...list.slice(0, at), item, ...list.slice(at)];
export const removeItem = <T,>(list: T[], at: number): T[] => list.filter((_, i) => i !== at);

type Puck = Pick<PuckApi, "dispatch" | "getItemById" | "getSelectorForId">;

// Rewrites props of block `id` from the store's raw data (render props may hold inline-edit nodes):
// a single history entry, so undo/redo and the sidebar stay in sync.
export function updateProps(puck: Puck, id: string, change: (props: Record<string, unknown>) => Record<string, unknown>) {
  const item = puck.getItemById(id);
  const at = puck.getSelectorForId(id);
  if (!item || !at) return;
  puck.dispatch({
    type: "replace",
    data: { ...item, props: { ...item.props, ...change(item.props) } },
    destinationIndex: at.index,
    destinationZone: at.zone,
  });
}

/** Same for the page's own (root) props. */
export function updateRoot({ dispatch, appState }: Pick<PuckApi, "dispatch" | "appState">, props: Record<string, unknown>) {
  const { root } = appState.data;
  dispatch({ type: "replaceRoot", root: { ...root, props: { ...root.props, ...props } } });
}

/** `updateProps` on one array prop. */
export const updateList = (puck: Puck, id: string, prop: string, change: (list: unknown[]) => unknown[]) =>
  updateProps(puck, id, (props) => ({ [prop]: change(Array.isArray(props[prop]) ? props[prop] : []) }));

/** `updateProps` applying several deep prop changes (e.g. an image and its alt) as one history entry. */
export const updatePath = (puck: Puck, id: string, changes: [PropPath, unknown][]) =>
  updateProps(puck, id, (props) => changes.reduce((acc, [path, value]) => setPath(acc, path, value), props));

type Props = {
  /** The block id Puck passes to `render`. */
  id: string;
  /** Array prop the item belongs to. */
  prop: string;
  /** Index of this item in the array (shows « Supprimer »). */
  index?: number;
  /** New item to insert after `index` (or at the end) (shows the add button). */
  blank?: object;
  addLabel?: string;
  /** Names the item when the buttons sit away from it (a control strip under the section). */
  removeLabel?: string;
};

const btn =
  "rounded border border-dashed border-current/50 bg-background/90 px-2 py-0.5 font-sans text-xs font-normal normal-case tracking-normal text-foreground hover:border-solid";

export function ItemActions({ id, prop, index, blank, addLabel = "+ Ajouter", removeLabel = "Supprimer" }: Props) {
  const getPuck = useGetPuck();
  const set = (change: (list: unknown[]) => unknown[]) => updateList(getPuck(), id, prop, change);
  // Puck disables pointer events inside blocks and covers them with its drag overlay; a portal stays clickable, never drags.
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => registerOverlayPortal(ref.current, { disableDrag: true, disableDragOnFocus: false }), []);
  return (
    <span ref={ref} data-editor-control="" className="mt-2 inline-flex gap-2">
      {blank && (
        <button type="button" className={btn} onClick={() => set((l) => addItem(l, blank, index === undefined ? l.length : index + 1))}>
          {addLabel}
        </button>
      )}
      {index !== undefined && (
        <button type="button" className={btn} onClick={() => set((l) => removeItem(l, index))}>
          {removeLabel}
        </button>
      )}
    </span>
  );
}
