import type { ComponentConfig } from "@measured/puck";
import { buttonField, ctaWith, type ButtonStyle } from "@/components/puck-blocks/tokens/buttons";
import type { ReactNode } from "react";
import { pickVariant, variantOptions } from "@/components/puck-blocks/tokens/tones";
import type { Editable } from "@/components/puck-blocks/editing";
import { NavbarSheet } from "./NavbarSheet";

// Header treatments (structure, not color): see .claude/rules/design-pipeline.md for which site uses which.
const VARIANTS = [
  ["bar", "Bar (brand left, links right)"],
  ["minimal", "Minimal (spaced caps, hairline)"],
  ["centered", "Centered (brand over links)"],
  ["ribbon", "Ribbon (info strip + bar)"],
  ["overlay", "Overlay (transparent over a full-bleed hero)"],
  ["split", "Split (two links, brand, two links)"],
  ["stacked", "Stacked (large brand + tagline, ruled link row)"],
  ["rail", "Rail (fixed left column from lg)"],
  ["index", "Index (numbered links in columns)"],
  ["action", "Action (bar with a booking button)"],
  ["dock", "Dock (brand on top, menu and button fixed at the bottom)"],
  ["contents", "Contents (a table of contents, each link with its fact)"],
  ["drawer", "Drawer (letterhead in three columns, side sheet on mobile)"],
] as const;
export type NavbarVariant = (typeof VARIANTS)[number][0];

export type NavbarProps = { variant?: NavbarVariant; brand: string; tagline?: string; links: { label: string; href: string; /** `contents`: the fact beside the link. */ note?: string }[]; /** `action`, `rail`, `dock`, `drawer`: the booking button. */ actionLabel?: string; actionHref?: string; actionStyle?: ButtonStyle } & Editable;

export const navbarVariant = (p: Pick<NavbarProps, "variant">) => pickVariant(p.variant, VARIANTS.map((v) => v[0]));

// One Navbar per page (structural block), so a fixed id is safe.
export const MENU_ID = "site-menu";

/** Mobile sheet per variant (below lg): `trigger` = burger/close look, `text` = « Pages » / « Fermer » beside the
 *  icon (else its aria-label), `sheet` = the panel surface on the scrim, `list` / `link` = stacked list overrides (prefixed max-lg: so desktop is unchanged). */
export const SHEETS: Record<NavbarVariant, { trigger: string; text: boolean; sheet: string; head: string; list: string; link: string }> = {
  bar: {
    trigger: "size-11 justify-center rounded-[var(--radius)] border border-border hover:border-foreground",
    text: false,
    sheet: "border-b border-border bg-background text-foreground",
    head: "justify-end",
    list: "max-lg:flex-col max-lg:gap-0 max-lg:divide-y max-lg:divide-border max-lg:text-lg",
    link: "max-lg:py-3",
  },
  minimal: {
    trigger: "min-h-11 px-1 text-xs tracking-[0.2em] uppercase hover:text-primary",
    text: true,
    sheet: "border-b border-border bg-background text-foreground",
    head: "justify-end",
    list: "max-lg:flex-col max-lg:gap-0 max-lg:divide-y max-lg:divide-border max-lg:text-sm max-lg:tracking-[0.3em]",
    link: "max-lg:py-4",
  },
  centered: {
    trigger: "mt-6 min-h-11 w-full justify-center border-y border-foreground/70 text-xs tracking-wide uppercase hover:text-primary",
    text: true,
    sheet: "bg-background text-center text-foreground",
    head: "justify-center",
    list: "max-lg:mt-2 max-lg:flex-col max-lg:items-center max-lg:gap-1 max-lg:border-0 max-lg:py-4 max-lg:text-base",
    link: "max-lg:justify-center max-lg:px-4",
  },
  ribbon: {
    trigger: "min-h-11 rounded-[var(--radius)] bg-muted px-3 text-sm hover:text-primary",
    text: true,
    sheet: "border-b border-border bg-card text-foreground",
    head: "justify-end",
    list: "max-lg:flex-col max-lg:gap-1 max-lg:text-base",
    link: "max-lg:px-3",
  },
  overlay: {
    trigger: "size-11 justify-center border border-white/60 text-white hover:border-white",
    text: false,
    sheet: "bg-black text-white",
    head: "justify-end",
    list: "max-lg:flex-col max-lg:gap-1 max-lg:py-4 max-lg:text-2xl",
    link: "",
  },
  split: {
    trigger: "min-h-11 min-w-11 justify-center border-b border-foreground px-2 text-sm hover:text-primary",
    text: true,
    sheet: "border-b-2 border-foreground bg-card text-foreground",
    head: "justify-center",
    list: "max-lg:mt-2 max-lg:flex max-lg:flex-col max-lg:items-center max-lg:gap-1 max-lg:text-xl",
    link: "max-lg:justify-center",
  },
  stacked: {
    trigger: "min-h-11 border-2 border-foreground px-4 text-sm font-semibold hover:bg-foreground hover:text-background",
    text: true,
    sheet: "border-b-2 border-foreground bg-muted text-foreground",
    head: "justify-start",
    list: "max-lg:mt-3 max-lg:flex-col max-lg:gap-0 max-lg:divide-y-2 max-lg:divide-foreground/20 max-lg:border-0 max-lg:text-lg",
    link: "max-lg:py-3",
  },
  rail: {
    trigger: "size-11 justify-center bg-foreground text-background hover:bg-primary hover:text-primary-foreground",
    text: false,
    sheet: "bg-foreground text-background",
    head: "justify-end",
    list: "max-lg:flex max-lg:flex-col max-lg:gap-2 max-lg:py-4 max-lg:text-3xl",
    link: "",
  },
  index: {
    trigger: "min-h-11 min-w-11 justify-center px-1 font-mono text-xs uppercase hover:text-primary",
    text: true,
    sheet: "border-b border-foreground bg-background text-foreground",
    head: "justify-end",
    list: "max-lg:grid max-lg:grid-cols-1 max-lg:gap-0 max-lg:divide-y max-lg:divide-foreground/25",
    link: "max-lg:gap-4 max-lg:py-3",
  },
  action: {
    trigger: "min-h-11 border border-border px-3 text-sm hover:border-foreground rounded-[var(--radius)]",
    text: true,
    sheet: "border-b-4 border-primary bg-background text-foreground",
    head: "justify-start",
    list: "max-lg:flex-col max-lg:gap-1 max-lg:text-lg",
    link: "max-lg:py-2",
  },
  // The panel rises from the bottom bar; the scrim keeps 3rem above it.
  dock: {
    trigger: "min-h-11 border border-current px-4 text-sm outline-current hover:underline",
    text: true,
    sheet: "bg-foreground text-background max-lg:absolute max-lg:inset-x-0 max-lg:bottom-0 max-lg:max-h-[calc(100%-3rem)] max-lg:overflow-y-auto",
    head: "justify-between",
    list: "max-lg:flex-col max-lg:gap-0 max-lg:divide-y max-lg:divide-current/25 max-lg:text-xl",
    link: "max-lg:py-3",
  },
  // Equal rows over the screen's height, but for a strip of scrim (what a tap closes on).
  contents: {
    trigger: "min-h-11 border-y-2 border-foreground px-1 text-sm hover:text-primary",
    text: true,
    sheet: "border-b-2 border-foreground bg-background text-foreground max-lg:flex max-lg:min-h-[calc(100dvh-3.5rem)] max-lg:flex-col",
    head: "justify-end",
    list: "max-lg:mt-3 max-lg:flex-1 max-lg:auto-rows-fr max-lg:border-t max-lg:border-foreground/30",
    link: "max-lg:h-full max-lg:text-lg",
  },
  drawer: {
    trigger: "size-11 justify-center border-l-2 border-foreground hover:text-primary",
    text: false,
    sheet: "bg-card text-card-foreground max-lg:ml-auto max-lg:flex max-lg:min-h-dvh max-lg:w-[min(20rem,85vw)] max-lg:flex-col max-lg:border-l-2 max-lg:border-foreground",
    head: "justify-end",
    list: "max-lg:mt-3 max-lg:gap-1 max-lg:text-xl",
    link: "max-lg:py-2",
  },
};

function Icon({ close }: { close?: boolean }) {
  const bar = "block h-0.5 w-5 bg-current";
  return close ? (
    <span aria-hidden className="relative block size-5">
      <span className={`${bar} absolute top-[9px] rotate-45`} />
      <span className={`${bar} absolute top-[9px] -rotate-45`} />
    </span>
  ) : (
    <span aria-hidden className="flex flex-col gap-[5px]">
      <span className={bar} />
      <span className={bar} />
      <span className={bar} />
    </span>
  );
}

/** `id` of the sheet. None in a style thumbnail: several sit on one page, and nothing in them can be pressed. */
function Trigger({ variant, id, close }: { variant: NavbarVariant; id?: string; close?: boolean }) {
  const s = SHEETS[variant];
  const word = close ? "Fermer" : "Pages";
  return (
    <button
      type="button"
      popoverTarget={id}
      popoverTargetAction={close ? "hide" : "show"}
      aria-label={s.text ? undefined : close ? "Fermer le menu" : "Pages du site"}
      className={`site-burger inline-flex shrink-0 cursor-pointer items-center gap-2.5 lg:hidden ${s.trigger}`}
    >
      <Icon close={close} />
      {s.text && <span>{word}</span>}
    </button>
  );
}

/** The links: inline from lg; below lg a native popover sheet opened by the burger, in the editor too (each label exists
 *  once, so it stays inline-editable: in the bar, or in the opened sheet). */
function Menu({ variant, links, id, editing, className, linkClass = "hover:text-primary", notes, foot }: { variant: NavbarVariant; links: NavbarProps["links"]; id?: string; editing: boolean; className: string; linkClass?: string; notes?: boolean; foot?: ReactNode }) {
  const s = SHEETS[variant];
  return (
    <>
      <Trigger variant={variant} id={id} />
      <NavbarSheet id={id} popover="auto" editing={editing} className="site-menu lg:contents">
        <div className={`lg:contents max-lg:px-6 max-lg:pt-3 max-lg:pb-6 ${s.sheet}`}>
          <div className={`flex lg:hidden ${s.head}`}>
            <Trigger variant={variant} id={id} close />
          </div>
          <ul className={`${className} ${s.list}`}>
            {links.map((l, i) => (
              <li key={i}>
                <a href={l.href} className={`${linkClass} max-lg:flex max-lg:min-h-11 max-lg:items-center ${s.link}`}>
                  {notes ? <><span className="min-w-0">{l.label}</span>{l.note && <span className="max-w-[60%] text-right text-sm tabular-nums">{l.note}</span>}</> : l.label}
                </a>
              </li>
            ))}
          </ul>
          {foot}
        </div>
      </NavbarSheet>
    </>
  );
}

export function Navbar(props: NavbarProps) {
  const { brand, tagline, links } = props;
  const editing = !!props.puck?.isEditing;
  const variant = navbarVariant(props);
  const menu = (className: string, linkClass?: string, more?: { notes?: boolean; foot?: ReactNode }) => <Menu variant={variant} links={links} id={editing && !props.id ? undefined : MENU_ID} editing={editing} className={className} linkClass={linkClass} {...more} />;
  switch (variant) {
    case "minimal":
      return (
        <nav className="border-b border-border bg-background px-6 py-6 text-foreground">
          <div className="mx-auto flex max-w-6xl flex-wrap items-baseline justify-between gap-x-10 gap-y-3 max-lg:flex-nowrap max-lg:items-center">
            <span className="site-heading min-w-0 text-base tracking-[0.35em] uppercase">{brand}</span>
            {menu("flex flex-wrap gap-x-8 gap-y-1 text-xs tracking-[0.2em] uppercase")}
          </div>
        </nav>
      );
    case "centered":
      return (
        <nav className="bg-background px-6 pt-8 pb-0 text-center text-foreground">
          <span className="site-heading block text-3xl sm:text-4xl">{brand}</span>
          {tagline && <p className="mt-1 text-xs tracking-[0.3em] text-muted-foreground uppercase">{tagline}</p>}
          {menu("mx-auto mt-6 flex max-w-3xl flex-wrap justify-center gap-x-5 gap-y-2 border-y border-foreground/70 py-3 text-xs tracking-wide uppercase sm:gap-x-8 sm:text-sm")}
        </nav>
      );
    case "ribbon":
      return (
        <header className="text-foreground">
          {tagline && <p className="bg-primary px-6 py-2 text-center text-xs font-medium tracking-wide text-primary-foreground">{tagline}</p>}
          <nav className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 border-b border-border bg-card px-6 py-5 max-lg:flex-nowrap">
            <span className="site-heading min-w-0 text-2xl italic">{brand}</span>
            {menu("flex flex-wrap gap-1 text-sm sm:gap-2", "inline-block rounded-[var(--radius)] px-2 py-1.5 hover:bg-muted sm:px-3")}
          </nav>
        </header>
      );
    case "overlay":
      // Sits on the next block (meant for a full-bleed ShowcaseHero); the site root is `relative`. Its own black/55 backing
      // keeps white text >= 4.8:1 even when a client puts it above a light block.
      return (
        <nav className="site-overlay absolute inset-x-0 top-0 z-10 flex bg-black/55 flex-wrap items-center justify-between gap-x-6 gap-y-2 px-6 py-5 text-white max-lg:flex-nowrap max-lg:py-3">
          <span className="site-heading min-w-0 text-xl">{brand}</span>
          {menu("flex flex-wrap gap-x-6 gap-y-1 text-sm", "underline-offset-4 hover:underline")}
        </nav>
      );
    case "split":
      // Links 1-2, the brand, links 3-4 on one line from lg (one list: the third link jumps the centred brand with a margin).
      return (
        <nav className="relative flex flex-wrap items-center justify-between gap-4 border-b-2 border-foreground bg-background px-6 py-5 text-foreground lg:justify-center">
          <span className="site-heading min-w-0 text-2xl lg:absolute lg:left-1/2 lg:-translate-x-1/2 lg:text-3xl">{brand}</span>
          {menu("grid w-full max-w-6xl grid-cols-[1fr_1fr_minmax(14rem,1.6fr)_1fr_1fr] items-center gap-x-4 text-center text-sm lg:[&>li:nth-child(3)]:col-start-4")}
        </nav>
      );
    case "stacked":
      return (
        <nav className="bg-background px-6 pt-6 text-foreground">
          <div className="mx-auto max-w-6xl">
            <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-2">
              <span className="site-heading min-w-0 text-2xl leading-none sm:text-3xl">{brand}</span>
              {tagline && <p className="max-w-sm text-sm text-muted-foreground">{tagline}</p>}
            </div>
            <div className="mt-5 border-y-2 border-foreground py-2">
              {menu("flex flex-wrap justify-between gap-x-6 gap-y-1 text-sm font-medium")}
            </div>
          </div>
        </nav>
      );
    case "rail":
      return (
        <nav className="site-rail flex items-center justify-between gap-4 border-b border-border bg-background px-6 py-4 text-foreground lg:flex-col lg:items-stretch lg:justify-start lg:gap-10 lg:border-r lg:border-b-0 lg:py-10">
          <span className="site-heading min-w-0 text-2xl leading-none lg:text-4xl">{brand}</span>
          {menu("flex flex-col gap-3 text-base")}
          <div className="max-lg:hidden lg:mt-auto">
            {tagline && <p className="text-sm whitespace-pre-line text-muted-foreground">{tagline}</p>}
            {props.actionLabel && <a href={props.actionHref} className={ctaWith("mt-5", props.actionStyle, "motion-cta mt-5 inline-block bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground hover:bg-primary/85")}>{props.actionLabel}</a>}
          </div>
        </nav>
      );
    case "index":
      return (
        <nav className="border-b border-foreground bg-background px-6 py-4 text-foreground">
          <div className="mx-auto grid max-w-6xl grid-cols-[minmax(0,1fr)_auto] items-center gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,3fr)]">
            <span className="site-heading min-w-0 text-xl">{brand}</span>
            {menu("grid grid-cols-4 gap-x-6 text-sm [counter-reset:nav] [&>li>a]:before:mr-2 [&>li>a]:before:font-mono [&>li>a]:before:text-xs [&>li>a]:before:text-primary [&>li>a]:before:content-['0'_counter(nav)] [&>li]:border-current/40 [&>li]:[counter-increment:nav] lg:[&>li]:border-l lg:[&>li]:pl-3")}
          </div>
        </nav>
      );
    case "action":
      return (
        <nav className="flex items-center justify-between gap-x-6 border-b border-border bg-background px-6 py-3 text-foreground">
          <span className="site-heading min-w-0 text-xl lg:mr-auto">{brand}</span>
          {menu("flex flex-wrap gap-x-6 gap-y-1 text-sm")}
          {props.actionLabel && <a href={props.actionHref} className={ctaWith("shrink-0 max-sm:hidden", props.actionStyle, "motion-cta shrink-0 rounded-[var(--radius)] bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground hover:bg-primary/85 max-sm:hidden")}>{props.actionLabel}</a>}
        </nav>
      );
    case "dock":
      // `site-dock-bar`: globals.css keeps the page's end clear of it, and the editor's carousel stops above it (seenCanvas).
      return (
        <nav className="border-b-2 border-foreground bg-background px-6 py-4 text-foreground">
          <div className="mx-auto flex max-w-6xl flex-wrap items-baseline justify-between gap-x-8 gap-y-1">
            <span className="site-heading min-w-0 text-2xl leading-none">{brand}</span>
            {tagline && <p className="max-w-sm text-sm text-muted-foreground">{tagline}</p>}
          </div>
          <div className="site-dock-bar fixed inset-x-0 bottom-0 z-10 flex items-center justify-between gap-x-6 bg-foreground px-6 py-2 text-background">
            {menu("flex flex-wrap gap-x-8 gap-y-1 text-sm", "underline-offset-4 outline-current hover:underline")}
            {props.actionLabel && <a href={props.actionHref} className={ctaWith("min-h-11 min-w-0", props.actionStyle, "motion-cta flex min-h-11 min-w-0 items-center bg-primary px-5 py-2 text-center text-sm font-medium text-primary-foreground hover:bg-primary/85")}>{props.actionLabel}</a>}
          </div>
        </nav>
      );
    case "contents":
      return (
        <nav className="bg-background px-6 py-4 text-foreground lg:py-8">
          <div className="mx-auto grid max-w-6xl grid-cols-[minmax(0,1fr)_auto] items-center gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] lg:items-start">
            <div className="min-w-0">
              <span className="site-heading block text-2xl leading-none lg:text-4xl">{brand}</span>
              {tagline && <p className="mt-2 text-sm text-muted-foreground">{tagline}</p>}
            </div>
            {menu("grid gap-x-10 text-base lg:grid-cols-2 [&>li]:border-b [&>li]:border-foreground/30 lg:[&>li:nth-child(-n+2)]:border-t-2 lg:[&>li:nth-child(-n+2)]:border-t-foreground", "flex items-baseline justify-between gap-x-4 py-2 hover:text-primary", { notes: true })}
          </div>
        </nav>
      );
    case "drawer":
      return (
        <nav className="border-b border-border bg-background px-6 py-4 text-foreground lg:py-8">
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-6 lg:grid lg:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] lg:items-start">
            <span className="site-heading min-w-0 text-2xl leading-none lg:order-2 lg:max-w-md lg:text-center lg:text-4xl">{brand}</span>
            {menu("grid text-sm lg:order-3 lg:justify-items-end lg:gap-1 lg:border-r-2 lg:border-foreground lg:pr-4", undefined, {
              foot: (tagline || props.actionLabel) && (
                <div className="max-lg:mt-auto max-lg:pt-6 lg:order-1">
                  {tagline && <p className="text-sm whitespace-pre-line">{tagline}</p>}
                  {props.actionLabel && <a href={props.actionHref} className={ctaWith("mt-4 min-h-11", props.actionStyle, "motion-cta mt-4 inline-flex min-h-11 items-center bg-primary px-5 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/85")}>{props.actionLabel}</a>}
                </div>
              ),
            })}
          </div>
        </nav>
      );
    default:
      return (
        <nav className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-b border-border bg-background px-6 py-4 text-foreground max-lg:flex-nowrap max-lg:py-3">
          <span className="min-w-0 text-lg font-semibold lg:whitespace-nowrap">{brand}</span>
          {menu("flex flex-wrap gap-x-5 gap-y-1 text-sm")}
        </nav>
      );
  }
}

export const NavbarConfig: ComponentConfig<NavbarProps> = {
  label: "Barre de navigation",
  // Structural block: clients edit text/links but can't move or remove it.
  permissions: { delete: false, drag: false, duplicate: false },
  fields: {
    variant: { type: "select", label: "Style", options: variantOptions(VARIANTS) },
    brand: { type: "text", label: "Brand", contentEditable: true },
    tagline: { type: "text", label: "Slogan", contentEditable: true },
    links: {
      type: "array",
      label: "Links",
      arrayFields: { label: { type: "text", contentEditable: true }, href: { type: "text" }, note: { type: "text", label: "Précision", contentEditable: true } },
      getItemSummary: (item) => item.label || "Link",
    },
    actionLabel: { type: "text", label: "Texte du bouton", contentEditable: true },
    actionHref: { type: "text", label: "Lien du bouton" },
    actionStyle: buttonField("Bouton d'action"),
  },
  defaultProps: { variant: "bar", brand: "My Business", links: [{ label: "Contact", href: "#contact" }] },
  render: Navbar,
};
