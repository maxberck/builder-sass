"use client";

import { Puck, useGetPuck, type Data, type Overrides } from "@measured/puck";
// no-external: puck.css @imports rsms.me/inter, which the CSP blocks (chunk load rejects with an Event).
import "@measured/puck/no-external.css";
import { createContext, useContext, useEffect, useRef, useState, useSyncExternalStore, type MouseEvent, type ReactNode } from "react";
import { Modal } from "@/components/app/Modal";
import { chipState, Fill, link } from "@/components/landing/ui";
import { Button } from "@/components/ui/button";
import { puckConfig, type PuckCategory } from "@/config/puck.config";
import { savePageAction } from "./actions";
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
  const getPuck = useGetPuck();
  return <Button size="sm" onClick={() => publish(getPuck().appState.data)}>Publier</Button>;
};

// Nothing can be inserted, so the block drawer would only show dead drag handles.
const lockedDrawer: Overrides["drawer"] = () => (
  <p className="p-4 text-sm text-muted-foreground">
    L&apos;ordre des sections est verrouillé. Cliquez sur un texte de la page ou sur une section pour la modifier.
  </p>
);

const overrides = { header, headerActions };
const lockedOverrides = { ...overrides, drawer: lockedDrawer };

export function EditorClient({ siteId, siteName, slug, slugs, back, initialData, permissions, allowedCategories }: Props) {
  const [status, setStatus] = useState<string | null>(null);
  const [leaving, setLeaving] = useState<string | null>(null); // href the user asked for
  // Last edit not published yet, null when there is none. A ref: re-rendering on the first keystroke would disturb inline editing.
  const unsaved = useRef<Data | null>(null);
  // Puck seeds its sidebar state from window.matchMedia, so its SSR markup never matches on mobile: render it client-only.
  const mounted = useSyncExternalStore(noop, () => true, () => false);

  useEffect(() => {
    const warn = (e: BeforeUnloadEvent) => {
      if (unsaved.current) e.preventDefault();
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
  }, []);

  // Hide every drawer category the role isn't allowed to insert from (incl. uncategorized "other").
  const config = {
    ...puckConfig,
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
    const edit = unsaved.current;
    setStatus("Publication…");
    try {
      await savePageAction(siteId, slug, data);
    } catch {
      setStatus("La page n’a pas été publiée. Vos modifications sont toujours à l’écran : réessayez.");
      return false;
    }
    // Edits made while the request was running are still to publish.
    if (unsaved.current === edit) unsaved.current = null;
    setStatus("Page publiée");
    return true;
  }

  const guard = (e: MouseEvent<HTMLAnchorElement>) => {
    if (!unsaved.current || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    setLeaving(e.currentTarget.href);
  };

  if (!mounted) return null;

  // Plain <a>: see PageLinks.
  const bar = (
    <nav aria-label={`Pages de ${siteName}`} className="flex flex-wrap items-center gap-x-5 gap-y-2 border-b border-foreground bg-background px-4 py-2 text-foreground">
      <a href={back.href} onClick={guard} className={`${link} font-mono text-xs`}><span aria-hidden>← </span>{back.label}</a>
      <p className="max-w-full truncate text-sm font-bold tracking-tight">{siteName}</p>
      <ul className="flex flex-wrap gap-2">
        {slugs.map((s) => (
          <li key={s} className="min-w-0">
            {s === slug ? (
              <span aria-current="page" className={chipState}>{pageLabel(s)}</span>
            ) : (
              <a href={editorHref(siteId, s)} onClick={guard} className={chipState}><Fill>{pageLabel(s)}</Fill></a>
            )}
          </li>
        ))}
      </ul>
    </nav>
  );

  return (
    <Editor value={{ bar, publish }}>
      <Puck
        config={config}
        data={initialData}
        permissions={puckPermissions(permissions)}
        overrides={permissions.canInsert ? overrides : lockedOverrides}
        onChange={(data) => {
          unsaved.current = data;
        }}
      />
      {leaving && (
        <Modal title="Modifications non publiées" closeLabel="Rester ici" onClose={() => setLeaving(null)}>
          <p className="leading-relaxed">
            La page « {pageLabel(slug)} » a été modifiée. Sans publication, ces modifications seront perdues.
          </p>
          <div className="flex flex-wrap gap-3">
            <Button
              onClick={async () => {
                setLeaving(null); // the status message would sit under the dialog
                if (unsaved.current && !(await publish(unsaved.current))) return;
                location.assign(leaving);
              }}
            >
              Publier et continuer
            </Button>
            <Button
              variant="outline"
              onClick={() => {
                unsaved.current = null;
                location.assign(leaving);
              }}
            >
              Continuer sans publier
            </Button>
          </div>
        </Modal>
      )}
      {status && (
        <div role="status" className="fixed bottom-4 right-4 left-4 z-50 ml-auto w-fit border border-background bg-foreground px-4 py-2 text-sm text-background">
          {status}
        </div>
      )}
    </Editor>
  );
}
