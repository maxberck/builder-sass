"use client";

import { Puck, type Data } from "@measured/puck";
// no-external: puck.css @imports rsms.me/inter, which the CSP blocks (chunk load rejects with an Event).
import "@measured/puck/no-external.css";
import { useState, useSyncExternalStore } from "react";
import { puckConfig, type PuckCategory } from "@/config/puck.config";
import { savePageAction } from "./actions";
import { puckPermissions, type EditorPermissions } from "./slug";

const noop = () => () => {};

type Props = {
  siteId: string;
  slug: string;
  initialData: Data;
  permissions: EditorPermissions;
  allowedCategories: PuckCategory[];
};

export function EditorClient({ siteId, slug, initialData, permissions, allowedCategories }: Props) {
  const [status, setStatus] = useState<string | null>(null);
  // Puck seeds its sidebar state from window.matchMedia, so its SSR markup never matches on mobile: render it client-only.
  const mounted = useSyncExternalStore(noop, () => true, () => false);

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

  if (!mounted) return null;

  return (
    <>
      <Puck
        config={config}
        data={initialData}
        permissions={puckPermissions(permissions)}
        // Nothing can be inserted, so the block drawer would only show dead drag handles.
        overrides={
          permissions.canInsert
            ? undefined
            : {
                components: () => (
                  <p className="p-4 text-sm text-muted-foreground">
                    L&apos;ordre des sections est verrouillé. Cliquez sur un texte de la page ou sur une section pour la modifier.
                  </p>
                ),
              }
        }
        onPublish={async (data) => {
          setStatus("Saving…");
          try {
            await savePageAction(siteId, slug, data);
            setStatus("Published");
          } catch (e) {
            setStatus(`Save failed: ${(e as Error).message}`);
          }
        }}
      />
      {status && (
        <div role="status" className="fixed bottom-4 right-4 z-50 rounded-lg bg-foreground px-4 py-2 text-sm text-background">
          {status}
        </div>
      )}
    </>
  );
}
