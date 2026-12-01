import type { ComponentConfig } from "@measured/puck";
import type { ReactNode } from "react";
import { ItemActions, type Editable } from "./editing";
import { TONES, toneField, type Tone } from "./tones";

// The comic page (Bulle signature, Pop Art #27): the counter's sandwiches drawn as one page of a Brussels comic strip. Panels sit
// on a black gutter grid in a wide / narrow / narrow / wide rhythm; each panel holds the photo, a speech balloon (`line`, what the
// cook says), a sound-effect burst (`sfx`) and a yellow caption box (dish + `caption`, price or time). No Ben-Day dots (taken by
// Sauces / Pistil): Pop Art is staged with panels, balloons and flat bursts. Hover: brutal preset (inset press on the panel).
export type Panel = { name: string; line: string; sfx: string; caption: string; image: string; imageAlt: string };
export type PlancheProps = { eyebrow: string; heading: string; intro: string; panels: Panel[]; footnote: string; tone: Tone } & Editable;

// Starburst for sound effects and names (flat, 12 points).
export const BURST = "[clip-path:polygon(50%_0,61%_18%,82%_8%,79%_30%,100%_35%,84%_52%,98%_72%,76%_74%,72%_96%,55%_82%,38%_100%,32%_78%,8%_86%,16%_63%,0_46%,18%_34%,8%_12%,32%_18%)]";
// wide / narrow / narrow / wide across 3 columns: every two panels fill one row.
export const panelSpan = (i: number) => (i % 4 === 0 || i % 4 === 3 ? "lg:col-span-2" : "");

/** A speech balloon with its tail (bottom-left). */
export function Balloon({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <p className={`relative w-fit max-w-[16rem] rounded-[50%] border-[3px] border-foreground bg-card px-5 py-3 text-center text-sm leading-snug font-semibold text-card-foreground ${className}`}>
      {children}
      <span aria-hidden className="absolute -bottom-3 left-8 size-4 border-r-[3px] border-b-[3px] border-foreground bg-card [clip-path:polygon(0_0,100%_0,100%_100%)] rotate-[30deg]" />
    </p>
  );
}

const blankPanel: Panel = { name: "Nouveau croque", line: "", sfx: "", caption: "", image: "", imageAlt: "" };

/* eslint-disable @next/next/no-img-element -- arbitrary client URLs */
export function Planche({ eyebrow, heading, intro, panels, footnote, tone, puck, id }: PlancheProps) {
  const t = TONES[tone] ?? TONES.default;
  const list = (panels ?? []).filter((p) => p.name);
  const editing = puck?.isEditing && id;
  return (
    <section className={`px-4 py-20 sm:px-6 sm:py-24 ${t.section}`}>
      <header className="mx-auto max-w-6xl">
        {eyebrow && <p className="w-fit bg-muted px-3 py-1 text-sm font-bold tracking-wide text-foreground uppercase">{eyebrow}</p>}
        {heading && <h2 className="mt-3 text-5xl text-balance uppercase sm:text-7xl">{heading}</h2>}
        {intro && <p className={`mt-4 max-w-xl text-pretty ${t.muted}`}>{intro}</p>}
      </header>
      {list.length > 0 && (
        <ol className="mx-auto mt-10 grid max-w-6xl gap-3 border-4 border-foreground bg-foreground p-3 lg:grid-cols-3">
          {list.map((p, i) => (
            <li key={i} className={`motion-card relative flex min-h-[20rem] flex-col overflow-hidden bg-background text-foreground ${panelSpan(i)}`}>
              <span className="sr-only">{`Case ${i + 1} sur ${list.length}`}</span>
              {/* Caption box: comics put the narration in a yellow box on the panel's top edge. */}
              <p className="relative z-10 w-fit border-r-[3px] border-b-[3px] border-foreground bg-muted px-3 py-1.5 text-foreground">
                <span className="site-heading text-xl tracking-wide uppercase">{p.name}</span>
                {p.caption && <span className="ml-2 font-semibold tabular-nums">{p.caption}</span>}
              </p>
              {p.image ? (
                <div className="motion-media absolute inset-0 overflow-hidden">
                  <img src={p.image} alt={p.imageAlt} className="size-full object-cover" />
                </div>
              ) : (
                <div aria-hidden className="absolute inset-0 bg-primary" />
              )}
              {p.line && <Balloon className="relative z-10 mt-4 ml-4">{p.line}</Balloon>}
              {p.sfx && (
                <p data-ornament="shape" className={`site-heading relative z-10 mt-auto mr-3 mb-3 grid size-28 -rotate-6 place-items-center self-end bg-primary p-5 text-center text-xl leading-none text-primary-foreground uppercase ${BURST}`}>{p.sfx}</p>
              )}
              {editing && <div className="relative z-10 mt-auto bg-card p-2"><ItemActions id={id} prop="panels" index={panels.indexOf(p)} /></div>}
            </li>
          ))}
        </ol>
      )}
      {editing && <div className="mx-auto mt-4 max-w-6xl"><ItemActions id={id} prop="panels" blank={blankPanel} addLabel="+ Ajouter une case" /></div>}
      {footnote && <p className={`mx-auto mt-6 max-w-6xl text-sm ${t.muted}`}>{footnote}</p>}
    </section>
  );
}

export const PlancheConfig: ComponentConfig<PlancheProps> = {
  label: "Planche de BD",
  fields: {
    eyebrow: { type: "text", label: "Eyebrow", contentEditable: true },
    heading: { type: "text", label: "Heading", contentEditable: true },
    intro: { type: "textarea", label: "Intro", contentEditable: true },
    panels: {
      type: "array",
      label: "Panels (one per dish)",
      arrayFields: {
        name: { type: "text", label: "Dish", contentEditable: true },
        caption: { type: "text", label: "Caption (price, time)", contentEditable: true },
        line: { type: "textarea", label: "Speech balloon", contentEditable: true },
        sfx: { type: "text", label: "Sound effect", contentEditable: true },
        image: { type: "text", label: "Image URL" },
        imageAlt: { type: "text", label: "Image alt" },
      },
      defaultItemProps: blankPanel,
      getItemSummary: (item) => item.name || "Case",
    },
    footnote: { type: "text", label: "Footnote", contentEditable: true },
    tone: toneField,
  },
  defaultProps: {
    eyebrow: "La planche",
    heading: "Au comptoir",
    intro: "",
    panels: [{ name: "Croque", line: "", sfx: "Crac !", caption: "7 €", image: "", imageAlt: "" }, { name: "Soupe", line: "", sfx: "", caption: "5 €", image: "", imageAlt: "" }],
    footnote: "",
    tone: "default",
  },
  render: Planche,
};
