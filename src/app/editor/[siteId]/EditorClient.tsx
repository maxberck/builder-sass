"use client";

import { Puck, useGetPuck, type Data, type Overrides, type Viewports } from "@measured/puck";
// no-external: puck.css @imports rsms.me/inter, which the CSP blocks (chunk load rejects with an Event).
import "@measured/puck/no-external.css";
import { motion, MotionConfig } from "framer-motion";
import { Check, Globe, House, ListTree, LoaderCircle, Lock, Mail, MousePointerClick, Redo2, SlidersHorizontal, Smartphone, TextCursorInput, Undo2 } from "lucide-react";
import { createContext, useContext, useEffect, useMemo, useRef, useState, useSyncExternalStore, type MouseEvent, type ReactNode } from "react";
import { Dock } from "@/components/app/Dock";
import { GuideBubble, GuideEnd } from "@/components/app/GuideBubble";
import { GUIDE_DONE, GUIDE_STEPS } from "@/lib/guide";
import { Modal } from "@/components/app/Modal";
import { microPill, pillAccent, pillLink, pillOutline, segment, segments } from "@/components/ui/pills";
import { puckConfig, type PuckCategory } from "@/config/puck.config";
import { cn } from "@/lib/utils";
import { discardProposalAction, restoreDeliveredAction, savePageAction } from "./actions";
import { setGuideStepAction } from "@/app/dashboard/guide-actions";
import { TrialPicker, type TrialModel } from "@/components/app/TrialPicker";
import { ImageEditProvider, ImagePanel } from "./ImagePanel";
import { BlockOverlay, CanvasFrame, Outline, showSidebars, useEditText, useToolGate } from "./SelectionFrame";
import { restrictStyles } from "./styles";
import { editorHref, pageLabel, puckPermissions, type EditorPermissions } from "./slug";
import { AllowedStyles, StylePreview, previewable, previewableRoot, usePuck, useStylePreview } from "./StyleCarousel";
import { GuideProvider, useGuide, useGuideState } from "./useGuide";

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
  /** Admin on a client-owned site: « Proposer » writes a proposal the client accepts or refuses, never the live page. */
  proposal?: Proposal | null;
  /** The client's trial site: nothing goes online, no domain or messages, photos are not replaced. */
  trial?: boolean;
  /** The five models the trial picker offers (computed by the page: the demos' content never reaches this bundle). */
  trialModels?: TrialModel[];
  /** Client whose site has a pending proposal. */
  clientNotice?: boolean;
  /** The page differs from the version the client received. */
  restorable?: boolean;
  /** Style keys the client may pick (`null`: admin, all). */
  allowedStyles: string[] | null;
  /** Guide d'accueil (client on their trial only): the stored step, 0..10; null = no guide here. */
  guideStep?: number | null;
  /** « Commander ce modèle » at the guide's end: `/commander?modele=<key of the trial's model>` (computed by the page). */
  orderHref?: string;
};
type Proposal = { clientName: string; stale: boolean; pending: boolean };

/** Last publish of this visit (`idle`: none yet). */
type Phase = "idle" | "publishing" | "done" | "failed";
// Overrides must keep their identity across renders (Puck remounts a new component type), so they read what changes from here.
// `published`: content() of what is stored; `restored`: the page opened on kept edits.
type Frame = { bar: ReactNode; siteId: string; trial: boolean; back: Props["back"]; phase: Phase; published: string; restored: boolean; publish: (data: Data) => void; proposal: Proposal | null; guideEnd: ReactNode };
const Editor = createContext<Frame>({ bar: null, siteId: "", trial: false, back: { href: "", label: "" }, phase: "idle", published: "", restored: false, publish: () => {}, proposal: null, guideEnd: null });

// Replaces Puck's own header (title, sidebar toggles, undo): the page bar above, the dock below (its grid row: globals.css).
const header: Overrides["header"] = function EditorHeader() {
  return (
    <>
      <div className="min-w-0" style={{ gridArea: "header" }}>{useContext(Editor).bar}</div>
      <EditorDock />
    </>
  );
};

/** Publish state and button. Reads Puck's data itself: a keystroke re-renders this, never Puck. */
function Publish() {
  const { phase, published, restored, publish, proposal } = useContext(Editor);
  const { setPending } = useStylePreview();
  const getPuck = useGetPuck();
  const data = usePuck((s) => s.appState.data);
  const dirty = useMemo(() => content(data) !== published, [data, published]);
  const busy = phase === "publishing";
  const status = proposal
    ? busy ? "Enregistrement de la proposition…"
      : phase === "failed" ? "La proposition n’a pas été enregistrée. Réessayez."
      : proposal.stale ? "Proposition obsolète : le client a publié depuis"
      : dirty ? "Modifications non proposées"
      : phase === "done" ? "Proposition enregistrée" : "Aucune modification"
    : busy ? "Publication…"
    : phase === "failed" ? "La page n’a pas été publiée. Réessayez."
    : dirty ? (restored && phase === "idle" ? "Modifications retrouvées, non publiées" : "Modifications non publiées")
    : phase === "done" ? "Page publiée" : "Aucune modification";
  return (
    <>
      <p role="status" className="flex items-center gap-2 text-xs text-foreground/75">
        <span aria-hidden className={cn("size-2 shrink-0 rounded-full transition-colors", phase === "failed" ? "bg-destructive" : busy || dirty ? "bg-cobalt" : "bg-foreground/25", busy && "motion-safe:animate-pulse")} />
        {status}
      </p>
      <button
        type="button"
        aria-disabled={busy}
        // An unconfirmed style is not published: the canvas goes back to what is.
        onClick={() => { if (!busy) { setPending(null); void publish(getPuck().appState.data); } }}
        data-guide="publish"
        className={pillAccent}
      >
        {busy ? <LoaderCircle aria-hidden className="size-4 motion-safe:animate-spin" /> : phase === "done" && !dirty && <Check aria-hidden className="size-4" />}
        {proposal ? "Proposer" : "Publier"}
      </button>
    </>
  );
}

/** Segmented page switcher. The highlight slides to the clicked page while its document loads. Plain <a>: see PageLinks. */
function PageSwitch({ siteId, slug, slugs, onLeave }: { siteId: string; slug: string; slugs: string[]; onLeave: () => void }) {
  const [target, setTarget] = useState(slug);
  const go = (e: MouseEvent, to: string) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return; // opens elsewhere: this page stays
    onLeave();
    setTarget(to);
  };
  return (
    <MotionConfig reducedMotion="user" transition={{ type: "spring", duration: 0.35, bounce: 0.15 }}>
      <ul data-guide="pages" className={segments}>
        {slugs.map((s) => (
          <li key={s} className="relative min-w-0">
            {s === target && (
              // Inline radius and shadow: framer-motion corrects them while the highlight is stretched.
              <motion.span layoutId="page" aria-hidden className="absolute inset-0 bg-background" style={{ borderRadius: 18, boxShadow: "0 1px 3px rgba(0,0,0,0.14)" }} />
            )}
            {s === slug ? (
              <span aria-current="page" className={cn(segment, "cursor-default active:scale-100")}>{pageLabel(s)}</span>
            ) : (
              <a href={editorHref(siteId, s)} onClick={(e) => go(e, s)} className={segment}>{pageLabel(s)}</a>
            )}
          </li>
        ))}
      </ul>
    </MotionConfig>
  );
}

/** Fixed canvas heights in a wide window only: scaled down in a narrow one, 900 px would leave no room for the carousel. */
const wideWindow = "(min-width: 1024px)";
const onWide = (notify: () => void) => {
  const query = window.matchMedia(wideWindow);
  query.addEventListener("change", notify);
  return () => query.removeEventListener("change", notify);
};
function useCanvasHeight() {
  const getPuck = useGetPuck();
  const wide = useSyncExternalStore(onWide, () => window.matchMedia(wideWindow).matches, () => true);
  const width = usePuck((s) => s.appState.ui.viewports.current.width);
  const height = usePuck((s) => s.appState.ui.viewports.current.height);
  useEffect(() => {
    const wanted = (wide && viewports.find((v) => v.width === width)?.height) || "auto";
    const { dispatch, appState } = getPuck();
    if (height !== wanted) dispatch({ type: "setUi", ui: { viewports: { ...appState.ui.viewports, current: { width, height: wanted } } } });
  }, [wide, width, height, getPuck]);
}

function EditorDock() {
  const { siteId, back, trial } = useContext(Editor);
  const getPuck = useGetPuck();
  const editText = useEditText();
  const { tool, setTool } = useStylePreview();
  useToolGate();
  useCanvasHeight();
  const selected = usePuck((s) => s.selectedItem?.props.id as string | undefined);
  const left = usePuck((s) => s.appState.ui.leftSideBarVisible);
  const right = usePuck((s) => s.appState.ui.rightSideBarVisible);
  const past = usePuck((s) => s.history.hasPast);
  const future = usePuck((s) => s.history.hasFuture);
  // One sidebar at a time where both would cover the canvas (Puck's own breakpoint).
  const toggle = (side: "left" | "right", show: boolean) =>
    showSidebars(getPuck(), window.matchMedia("(min-width: 638px)").matches || !show ? { [side]: show } : { left: false, right: false, [side]: show });
  // Links are plain <a> (hard): see PageLinks.
  return (
    <>
    <ImagePanel siteId={siteId} trial={trial} />
    <EditorGuide />
    <div className="pointer-events-none relative z-10 col-span-full row-start-3 flex justify-center border-t border-foreground/10 bg-muted py-1.5">
      <Dock
        label="Outils de l’éditeur"
        side="bottom"
        items={[
          { label: back.label, icon: <House />, href: back.href, hard: true },
          ...(trial ? [] : [
            { label: "domaines", icon: <Globe />, href: `/dashboard/sites/${siteId}/domains`, hard: true },
            { label: "messages", icon: <Mail />, href: `/dashboard/sites/${siteId}/messages`, hard: true },
          ]),
          null,
          { label: "annuler", guide: "undo", icon: <Undo2 />, disabled: !past, onClick: () => getPuck().history.back() },
          { label: "rétablir", icon: <Redo2 />, disabled: !future, onClick: () => getPuck().history.forward() },
          null,
          { label: "sélection", guide: "select", icon: <MousePointerClick />, wide: true, pressed: tool === "select", onClick: () => setTool(tool === "select" ? "none" : "select") },
          { label: "texte", guide: "text", icon: <TextCursorInput />, wide: true, pressed: tool === "text", onClick: () => (tool === "text" ? setTool("none") : editText(selected)) },
          null,
          { label: "sections", icon: <ListTree />, pressed: left, onClick: () => toggle("left", !left) },
          { label: "réglages", icon: <SlidersHorizontal />, pressed: right, onClick: () => toggle("right", !right) },
        ]}
      />
    </div>
    </>
  );
}

/** The bubble of the editor's steps (2-10), then its end: « Essayer un autre modèle » or « Commander ce modèle ». */
function EditorGuide() {
  const guide = useGuideState();
  const { phase, guideEnd } = useContext(Editor);
  const [ended, setEnded] = useState(false);
  const step = guide?.step ?? GUIDE_DONE;
  // Step « phone » on a canvas already on the phone: the gesture is the other way.
  const onPhone = usePuck((s) => s.appState.ui.viewports.current.width) === PHONE;
  const phone = GUIDE_STEPS[step]?.id === "phone" && onPhone;
  useGuide(guide && step < GUIDE_DONE ? GUIDE_STEPS[step].id : null, phase, (href) => {
    if (!guide) return;
    if (!href) return guide.go(step + 1);
    void setGuideStepAction(step + 1).catch(() => {}).then(() => { location.href = href; });
  });
  if (!guide || (step >= GUIDE_DONE && !ended)) return null;
  return (
    <GuideBubble
      step={step}
      onSkip={() => { if (step === GUIDE_DONE - 1) setEnded(true); guide.go(step + 1); }}
      onQuit={() => { setEnded(false); if (step < GUIDE_DONE) guide.go(GUIDE_DONE); }}
      end={guideEnd}
      anchor={GUIDE_STEPS[step]?.id === "phone" ? `button[title="Switch to ${phone ? "Large" : "Small"} viewport"]` : undefined}
      text={phone ? "Le canevas montre déjà le téléphone : passez au grand écran pour comparer." : undefined}
    />
  );
}

/** « Guide » in the bar of a trial: restarts at the first editor step. */
function GuideButton() {
  const guide = useGuideState();
  return guide && <button type="button" className={pillLink} onClick={guide.restart}>Guide</button>;
}

// Nothing can be inserted: an empty drawer, whose sidebar section globals.css hides. The page bar says the order is locked.
const lockedDrawer: Overrides["drawer"] = () => <span data-locked="" />;

// What publishing would store. Puck also fires onChange when nothing differs (block selected, data resolved on load).
// Keys sorted: jsonb stores them in its own order.
const content = (d: Data) =>
  JSON.stringify([d.content, d.root.props], (_, v) =>
    v && typeof v === "object" && !Array.isArray(v) ? Object.fromEntries(Object.entries(v).sort(([a], [b]) => (a < b ? -1 : 1))) : v,
  );

/** Edits kept by keepEdits, unless the stored page changed since. */
function keptDraft(key: string, saved: string): Data | null {
  if (typeof window === "undefined") return null;
  const draft = JSON.parse(sessionStorage.getItem(key) ?? "null") as { saved: string; data: Data } | null;
  return draft?.saved === saved ? draft.data : null;
}

// Phone, phone on its side, tablet, desktop. A fixed height is the fold: the canvas scrolls inside it (useCanvasHeight). Puck words the buttons « Switch to <label> viewport » (the e2e suites read it).
const PHONE = 390;
const viewports: Viewports = [
  { width: PHONE, height: 844, icon: "Smartphone", label: "Small" },
  { width: 844, height: 390, icon: <Smartphone aria-hidden className="size-4 rotate-90" />, label: "paysage" },
  { width: 768, height: "auto", icon: "Tablet", label: "Medium" },
  { width: 1440, height: 900, icon: "Monitor", label: "Large" },
];
const overrides = { header, componentOverlay: BlockOverlay, iframe: CanvasFrame, outline: Outline };
/** What the right sidebar edits. Puck's own field markup (ids, selects) stays: only a line above it. */
const lockedFields: Overrides["fields"] = ({ children, itemSelector }) => (
  <>
    <p className="px-4 pt-4 text-xs text-foreground/75">
      {itemSelector ? "Textes, photos et style de cette section. L’ordre des sections est verrouillé." : "Réglages de toute la page."}
    </p>
    {children}
  </>
);
// Locked blocks have no actions: Puck's bar (and the grab zone it leaves over the block's corner) is hidden the same way.
const lockedOverrides = { ...overrides, drawer: lockedDrawer, fields: lockedFields, actionBar: () => <span data-locked="" /> };
// Module level: a new `render` identity would remount every block.
const components = previewable(puckConfig.components);
const root = previewableRoot(puckConfig.root!);

/** Admin bar items of the proposal mode: for whom, and dropping the whole proposal (every page). */
function ProposalBar({ siteId, proposal }: { siteId: string; proposal: Proposal }) {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  return (
    <>
      <p className={cn(microPill, "max-w-full truncate")}>Proposition pour {proposal.clientName}</p>
      {proposal.pending && (
        <button type="button" className={pillOutline} onClick={() => setOpen(true)}>Abandonner la proposition</button>
      )}
      {open && (
        <Modal title="Abandonner la proposition ?" closeLabel="Annuler" onClose={() => setOpen(false)}>
          <p className="text-sm text-foreground/75">Toutes les pages proposées à {proposal.clientName} sont supprimées. Le site en ligne ne change pas.</p>
          <button
            type="button"
            aria-disabled={busy}
            className={pillAccent}
            onClick={async () => {
              if (busy) return;
              setBusy(true);
              await discardProposalAction(siteId);
              location.reload(); // the canvas goes back to the live page
            }}
          >
            Abandonner la proposition
          </button>
        </Modal>
      )}
    </>
  );
}

/** « Revenir au design d'origine »: puts the open page back live as the client received it, after a confirmation. */
function RestoreDelivered({ siteId, slug, onDone }: { siteId: string; slug: string; onDone: () => void }) {
  const [open, setOpen] = useState(false);
  const [phase, setPhase] = useState<"idle" | "busy" | "failed">("idle");
  return (
    <>
      <button type="button" data-guide="restore" className={pillOutline} onClick={() => setOpen(true)}>Revenir au design d’origine</button>
      {open && (
        <Modal title="Revenir au design d’origine ?" closeLabel="Annuler" onClose={() => setOpen(false)}>
          <p className="text-sm text-foreground/75">
            Cette page redevient telle que vous l’avez reçue, et elle est publiée tout de suite. Vos modifications de cette page sont perdues ; les autres pages ne changent pas.
          </p>
          {phase === "failed" && <p role="alert" className="text-sm text-destructive">La page n’a pas été rétablie. Réessayez.</p>}
          <button
            type="button"
            aria-disabled={phase === "busy"}
            className={pillAccent}
            onClick={async () => {
              if (phase === "busy") return;
              setPhase("busy");
              const res = await restoreDeliveredAction(siteId, slug).catch(() => null);
              if (!res?.ok) return setPhase("failed");
              onDone();
              location.reload(); // the canvas shows the restored page
            }}
          >
            Revenir au design d’origine
          </button>
        </Modal>
      )}
    </>
  );
}

export function EditorClient({ siteId, siteName, slug, slugs, back, initialData, permissions, allowedCategories, proposal: initialProposal = null, trial = false, trialModels = [], clientNotice = false, restorable = false, allowedStyles, guideStep = null, orderHref = "/commander" }: Props) {
  const draftKey = `draft:${siteId}:${slug}`;
  const [draft] = useState(() => keptDraft(draftKey, content(initialData)));
  const [phase, setPhase] = useState<Phase>("idle");
  const [published, setPublished] = useState(() => content(initialData));
  const [opened] = useState(published);
  const [proposal, setProposal] = useState(initialProposal);
  // Refs: re-rendering on the first keystroke would disturb inline editing. `saved` is what leaving compares with:
  // `published`, or the edits a page switch has just kept.
  const edited = useRef(draft ?? initialData);
  const saved = useRef(published);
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

  const styled = useMemo(() => (allowedStyles ? restrictStyles(components, root, new Set(allowedStyles)) : { components, root }), [allowedStyles]);
  // Hide every drawer category the role isn't allowed to insert from (incl. uncategorized "other").
  const config = {
    ...puckConfig,
    ...styled,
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
    setPhase("publishing");
    try {
      const { mode } = await savePageAction(siteId, slug, data);
      // The server decides; a site that changed owner since the page loaded switches mode on the next load.
      if (mode === "proposed") setProposal((p) => p && { ...p, pending: true });
    } catch {
      setPhase("failed");
      return;
    }
    saved.current = content(data);
    setPublished(saved.current);
    setPhase("done");
  }

  // No prompt: the edits wait in this tab until the page is opened again. If storage throws, the browser warning still applies.
  const keepEdits = () => {
    const now = content(edited.current);
    if (now === saved.current) return;
    sessionStorage.setItem(draftKey, JSON.stringify({ saved: saved.current, data: edited.current }));
    saved.current = now;
  };

  if (!mounted) return null;

  const leaveForTrial = () => { saved.current = content(edited.current); };

  const bar = (
    <div className="flex flex-wrap items-center gap-x-5 gap-y-2 border-b border-foreground/10 bg-muted px-3 py-2 text-foreground sm:px-4">
      <nav aria-label={`Pages de ${siteName}`} className="flex min-w-0 flex-wrap items-center gap-x-4 gap-y-2">
        <p className="max-w-full truncate text-sm font-semibold tracking-tight">{siteName}</p>
        <PageSwitch siteId={siteId} slug={slug} slugs={slugs} onLeave={keepEdits} />
      </nav>
      <div className="ml-auto flex flex-wrap items-center justify-end gap-x-4 gap-y-2">
        {trial && (
          <>
            <p className={microPill}>Site d’essai — rien n’est mis en ligne</p>
            <TrialPicker models={trialModels} className={pillLink} onLeave={leaveForTrial} />
            <GuideButton />
          </>
        )}
        {proposal && <ProposalBar siteId={siteId} proposal={proposal} />}
        {/* No beforeunload prompt on the reload: the edits it drops are the ones being thrown away. */}
        {/* A trial's pages were all delivered by its clone: publishing a change makes the page restorable, before any reload. */}
        {(restorable || (trial && published !== opened)) && <RestoreDelivered siteId={siteId} slug={slug} onDone={() => { saved.current = content(edited.current); }} />}
        {clientNotice && (
          <a href={`/dashboard/sites/${siteId}/proposition`} className={pillLink}>Une proposition de modification attend votre décision</a>
        )}
        {!permissions.canReorder && (
          <p title="L’ordre des sections est verrouillé : modifiez leurs textes, photos et styles." className={cn(microPill, "gap-1.5")}>
            <Lock aria-hidden className="size-3.5" /><span className="max-sm:sr-only">Ordre verrouillé</span>
          </p>
        )}
        <Publish />
      </div>
    </div>
  );

  return (
    <Editor value={{ bar, siteId, trial, back, phase, published, restored: !!draft, publish, proposal, guideEnd: <GuideEnd orderHref={orderHref} picker={<TrialPicker models={trialModels} onLeave={leaveForTrial} />} /> }}>
      <GuideProvider initial={trial ? guideStep : null}>
      <AllowedStyles value={allowedStyles}>
      <StylePreview>
        <ImageEditProvider>
        <Puck
          config={config}
          data={draft ?? initialData}
          permissions={puckPermissions(permissions)}
          viewports={viewports}
          overrides={permissions.canInsert ? overrides : lockedOverrides}
          onChange={(data) => {
            edited.current = data;
          }}
        />
        </ImageEditProvider>
      </StylePreview>
      </AllowedStyles>
      </GuideProvider>
    </Editor>
  );
}
