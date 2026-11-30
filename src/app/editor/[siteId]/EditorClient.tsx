"use client";

import { Puck, useGetPuck, type Data, type Overrides } from "@measured/puck";
// no-external: puck.css @imports rsms.me/inter, which the CSP blocks (chunk load rejects with an Event).
import "@measured/puck/no-external.css";
import { createContext, useContext, useEffect, useRef, useState, useSyncExternalStore, type MouseEvent, type ReactNode } from "react";
import { chipState, Fill, link } from "@/components/landing/ui";
import { Button } from "@/components/ui/button";
import { puckConfig, type PuckCategory } from "@/config/puck.config";
import { savePageAction } from "./actions";
import { StyleOverlay, StylePreview, previewable, useStylePreview } from "./StyleCarousel";
import { editorHref, pageLabel, puckPermissions, type EditorPermissions } from "./slug";

const noop = () => () => {};

type Props = {
  siteId: string;
  siteName: string;
  slug: string;
  slugs: string[];
  /** The role's landing view. */
  back: { href: string; label: string };
  initialData: Data;
  permissions: EditorPermissions;
  allowedCategories: PuckCategory[];
};

// Overrides must keep their identity across renders (Puck remounts a new component type), so they read what changes from here.
const Editor = createContext<{ bar: ReactNode; publish: (data: Data) => void }>({ bar: null, publish: () => {} });

const header: Overrides["header"] = function EditorHeader({ children }) {
  return (
    <div className="min-w-0" style={{ gridArea: "header" }}>
      {useContext(Editor).bar}
      {children}
    </div>
  );
};

const headerActions: Overrides["headerActions"] = function EditorActions() {
  const { publish } = useContext(Editor);
  const { setPending } = useStylePreview();
  const getPuck = useGetPuck();
  // An unconfirmed style is not published: the canvas goes back to what is.
  return <Button size="sm" onClick={() => { setPending(null); void publish(getPuck().appState.data); }}>Publier</Button>;
};

// Nothing can be inserted, so the block drawer would only show dead drag handles.
const lockedDrawer: Overrides["drawer"] = () => (
  <p className="p-4 text-sm text-muted-foreground">
    L&apos;ordre des sections est verrouillé. Cliquez sur un texte de la page ou sur une section pour la modifier.
  </p>
);

// What publishing would store. Puck also fires onChange when nothing differs (block selected, data resolved on load).
// Keys sorted: jsonb stores them in its own order.
const content = (d: Data) =>
  JSON.stringify([d.content, d.root.props], (_, v) =>
    v && typeof v === "object" && !Array.isArray(v) ? Object.fromEntries(Object.entries(v).sort(([a], [b]) => (a < b ? -1 : 1))) : v,
  );

/** Edits kept by switchPage, unless the stored page changed since. */
function keptDraft(key: string, saved: string): Data | null {
  if (typeof window === "undefined") return null;
  const draft = JSON.parse(sessionStorage.getItem(key) ?? "null") as { saved: string; data: Data } | null;
  return draft?.saved === saved ? draft.data : null;
}

const overrides = { header, headerActions, componentOverlay: StyleOverlay };
// Locked blocks have no actions: Puck's bar would only repeat the block name, where the style carousel goes.
const lockedOverrides = { ...overrides, drawer: lockedDrawer, actionBar: () => <></> };
// Module level: a new `render` identity would remount every block.
const components = previewable(puckConfig.components);

export function EditorClient({ siteId, siteName, slug, slugs, back, initialData, permissions, allowedCategories }: Props) {
  const draftKey = `draft:${siteId}:${slug}`;
  const [draft] = useState(() => keptDraft(draftKey, content(initialData)));
  const [status, setStatus] = useState(draft && "Vos modifications non publiées ont été retrouvées.");
  // Refs: re-rendering on the first keystroke would disturb inline editing.
  const edited = useRef(draft ?? initialData);
  const saved = useRef(content(initialData));
  // Puck seeds its sidebar state from window.matchMedia, so its SSR markup never matches on mobile: render it client-only.
  const mounted = useSyncExternalStore(noop, () => true, () => false);

  useEffect(() => {
    sessionStorage.removeItem(draftKey);
    const warn = (e: BeforeUnloadEvent) => {
      if (content(edited.current) !== saved.current) e.preventDefault();
    };
    // A page restored by Back holds an old tree: publishing it would overwrite what was saved since.
    const fresh = (e: PageTransitionEvent) => {
      if (e.persisted) location.reload();
    };
    window.addEventListener("beforeunload", warn);
    window.addEventListener("pageshow", fresh);
    return () => {
      window.removeEventListener("beforeunload", warn);
      window.removeEventListener("pageshow", fresh);
    };
  }, [draftKey]);

  // Hide every drawer category the role isn't allowed to insert from (incl. uncategorized "other").
  const config = {
    ...puckConfig,
    components,
    categories: {
      ...Object.fromEntries(
        Object.entries(puckConfig.categories ?? {}).map(([k, c]) => [
          k,
          { ...c, visible: allowedCategories.includes(k as PuckCategory) },
        ]),
      ),
      other: { visible: false },
    },
  } as typeof puckConfig;

  async function publish(data: Data) {
    setStatus("Publication…");
    try {
      await savePageAction(siteId, slug, data);
    } catch {
      setStatus("La page n’a pas été publiée. Vos modifications sont toujours à l’écran : réessayez.");
      return;
    }
    saved.current = content(data);
    setStatus("Page publiée");
  }

  // No prompt: the edits wait in this tab until the page is opened again. If storage throws, the browser warning still applies.
  const switchPage = (e: MouseEvent<HTMLAnchorElement>) => {
    const now = content(edited.current);
    if (now === saved.current || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    sessionStorage.setItem(draftKey, JSON.stringify({ saved: saved.current, data: edited.current }));
    saved.current = now;
  };

  if (!mounted) return null;

  // Plain <a>: see PageLinks.
  const bar = (
    <nav aria-label={`Pages de ${siteName}`} className="flex flex-wrap items-center gap-x-5 gap-y-2 border-b border-foreground bg-background px-4 py-2 text-foreground">
      <a href={back.href} className={`${link} font-mono text-xs`}><span aria-hidden>← </span>{back.label}</a>
      <p className="max-w-full truncate text-sm font-bold tracking-tight">{siteName}</p>
      <ul className="flex flex-wrap gap-2">
        {slugs.map((s) => (
          <li key={s} className="min-w-0">
            {s === slug ? (
              <span aria-current="page" className={chipState}>{pageLabel(s)}</span>
            ) : (
              <a href={editorHref(siteId, s)} onClick={switchPage} className={chipState}><Fill>{pageLabel(s)}</Fill></a>
            )}
          </li>
        ))}
      </ul>
    </nav>
  );

  return (
    <Editor value={{ bar, publish }}>
      <StylePreview>
        <Puck
          config={config}
          data={draft ?? initialData}
          permissions={puckPermissions(permissions)}
          overrides={permissions.canInsert ? overrides : lockedOverrides}
          onChange={(data) => {
            edited.current = data;
          }}
        />
      </StylePreview>
      {status && (
        <div role="status" className="fixed bottom-4 right-4 left-4 z-50 ml-auto w-fit border border-background bg-foreground px-4 py-2 text-sm text-background">
          {status}
        </div>
      )}
    </Editor>
  );
}
