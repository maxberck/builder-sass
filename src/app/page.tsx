import Link from "next/link";
import { CharRain } from "@/components/landing/CharRain";
import { DemoCard } from "@/components/landing/DemoCard";
import type { FakeBlock } from "@/components/landing/FakePage";
import { Intro } from "@/components/landing/Intro";
import { Journey } from "@/components/landing/Journey";
import { ArrivingFooter, PixelDisplayText, Raster, ScrollRail, StickyHeader } from "@/components/landing/motion";
import { noise } from "@/components/landing/pixel";
import { Stage } from "@/components/landing/Scenes";
import { Sc } from "@/components/landing/ScrambleText";
import { BRAND, btnDark, chipInverse, chipOnDark, Fill, focus, link, SectionTitle, textLink } from "@/components/landing/ui";
import { cn } from "@/lib/utils";
import { featuredDemos, orderHref } from "@/lib/demo";

/* ------------------------------------------------------------------------------------------------
 * LANDING_CONTENT: every piece of temporary business info lives here.
 * Swap brand, copy, FAQ and contact details below; the JSX never needs to change.
 * Items marked PLACEHOLDER are invented and must be replaced before going live.
 * ---------------------------------------------------------------------------------------------- */

type Cta = { label: string; href: string };

type LandingContent = {
  brand: { name: string; tagline: string };
  nav: Cta[];
  login: Cta;
  hero: { title: string[]; body: string; primary: Cta; secondary: Cta; site: string; caption: string; blocks: Record<FakeBlock, string>; changed: string };
  slogan: string;
  product: { heading: string; tail: string; cards: { title: string; list: string; items: string[]; body: string }[] };
  // Cards come from the seed files (featuredDemos), so they always match the live demos.
  examples: { heading: string; body: string; all: Cta; other: string };
  steps: { heading: string; tail: string; items: { title: string; body: string }[] };
  faq: { heading: string; items: { q: string; a: string }[] };
  contact: { heading: string; tail: string; body: string; email: string; phone: string; address: string; primary: Cta };
  footer: { columns: { title: string; links: Cta[] }[] };
  legal: { company: string; vat: string; year: number };
};

const LANDING_CONTENT: LandingContent = {
  brand: BRAND, // PLACEHOLDER brand name, in src/components/landing/ui.tsx (shared with /demos)
  nav: [
    { label: "Ce que nous faisons", href: "#produit" },
    { label: "Exemples", href: "/demos" },
    { label: "Méthode", href: "#methode" },
    { label: "Questions", href: "#questions" },
  ],
  login: { label: "connexion", href: "/login" },
  hero: {
    title: ["Votre site,", "sur mesure."],
    body: "Nous dessinons le site de votre établissement, sur votre propre nom de domaine. Ensuite, vous changez vous-même vos textes, vos photos, vos horaires et votre carte, sans jamais casser la mise en page.",
    primary: { label: "Voir des sites exemples", href: "#exemples" },
    secondary: { label: "Comment ça marche", href: "#methode" },
    site: "votre-nom.be : accueil",
    caption: "Une page vide, des blocs à essayer : cliquez, chacun change de mise en page.",
    blocks: { head: "En-tête", hero: "Ouverture", cards: "Cartes", foot: "Pied de page" },
    changed: "{label} : mise en page {n} sur {total}",
  },
  slogan: "Fait pour vous. Modifié par vous.",
  product: {
    heading: "Ce que nous faisons",
    tail: "pour votre établissement",
    cards: [
      {
        title: "Un site dessiné pour votre maison",
        list: "//ce qui vient de vous",
        items: ["votre carte", "vos photos", "votre façon de parler", "votre quartier"],
        body: "Couleurs, polices, ordre des pages : tout part de votre établissement. Pas un modèle recoloré que trois voisins utilisent déjà.",
      },
      {
        title: "Vous le modifiez vous-même",
        list: "//ce que vous changez",
        items: ["textes et titres", "photos", "horaires", "plats de la carte", "coordonnées"],
        body: "Vous cliquez sur un texte et vous le réécrivez. Les sections restent à leur place : vous ne pouvez pas casser la mise en page, même par erreur.",
      },
      {
        title: "Sur votre propre adresse",
        list: "//votre domaine",
        items: ["www.votre-nom.be", "aucun sous-domaine", "il reste à vous"],
        body: "Le site répond sur le nom de domaine que vous possédez. Si un jour vous partez, l’adresse part avec vous.",
      },
      {
        title: "Nous proposons, vous validez",
        list: "//quand vous manquez de temps",
        items: ["nouvelle saison", "nouvelles photos", "fermeture annuelle"],
        body: "Pas le temps ? Nous préparons la modification. Vous la voyez avant tout le monde et rien ne part en ligne sans votre accord.",
      },
    ],
  },
  examples: {
    heading: "Cinq sites, cinq maisons",
    body: "Même outil, même éditeur, et pourtant rien ne se ressemble : l’en-tête, l’ouverture, le rythme des pages et le pied de page changent avec chaque établissement.",
    all: { label: "Voir les 65 sites exemples", href: "/demos" },
    other: "Aucun ne vous ressemble ? Décrivez-nous ce que vous aimez →",
  },
  steps: {
    heading: "La méthode",
    tail: "en trois temps",
    items: [
      { title: "On échange", body: "Une heure avec vous : votre carte, vos photos, ce qui rend votre maison différente." },
      { title: "On construit", body: "Nous dessinons votre site et le branchons sur votre nom de domaine." },
      { title: "Vous prenez la main", body: "Vous recevez votre accès à l’éditeur et changez ce que vous voulez, quand vous voulez." },
    ],
  },
  faq: {
    heading: "Questions",
    items: [
      { q: "Est-ce que je peux casser mon site en le modifiant ?", a: "Non. L’ordre des sections est verrouillé : vous changez les textes, les photos et les listes, mais vous n’ajoutez, ne déplacez et ne supprimez aucune section." },
      { q: "Qu’est-ce que je peux changer moi-même ?", a: "Tout ce qui bouge dans la vie d’un établissement : textes, photos, horaires, plats de la carte, coordonnées. La mise en page, elle, reste celle que nous avons dessinée." },
      { q: "Pourquoi pas une adresse du type mon-resto.plateforme.com ?", a: "Parce que c’est votre nom qui doit apparaître. Le site répond uniquement sur votre domaine, ce qui sert aussi votre référencement." },
      { q: "Et si je ne veux pas m’en occuper ?", a: "Nous préparons la modification à votre place. Vous la voyez, vous la validez, et seulement alors elle part en ligne." },
    ],
  },
  contact: {
    heading: "Parlons de votre établissement",
    tail: "par e-mail ou par téléphone",
    body: "Vingt minutes au téléphone suffisent pour savoir si nous sommes faits pour travailler ensemble.",
    email: "bonjour@socle.be", // PLACEHOLDER
    phone: "+32 2 000 00 00", // PLACEHOLDER
    address: "Bruxelles, Belgique", // PLACEHOLDER
    primary: { label: "Écrire un e-mail", href: "mailto:bonjour@socle.be" }, // PLACEHOLDER
  },
  footer: {
    columns: [
      { title: "Produit", links: [{ label: "Ce que nous faisons", href: "#produit" }, { label: "Méthode", href: "#methode" }, { label: "Questions", href: "#questions" }] },
      { title: "Exemples", links: [{ label: "Cinq sites", href: "#exemples" }, { label: "Les 65 sites", href: "/demos" }] },
      { title: "Légal", links: [{ label: "Mentions légales", href: "#" }, { label: "Confidentialité", href: "#" }] }, // PLACEHOLDER pages
    ],
  },
  legal: {
    company: "Socle SRL", // PLACEHOLDER
    vat: "TVA BE 0000.000.000", // PLACEHOLDER
    year: 2026,
  },
};

/* ---------------------------------------------------------------------------------------------- */

const C = LANDING_CONTENT;
// Scroll-rail marks: heading ids below, labels from the copy above.
const RAIL = [
  { id: "hero-title", label: "Accueil" },
  { id: "produit-title", label: C.product.heading },
  { id: "exemples-title", label: C.examples.heading },
  { id: "methode-title", label: C.steps.heading },
  { id: "questions-title", label: C.faq.heading },
  { id: "contact-title", label: C.contact.heading },
];
// Hex twins of --foreground / --color-paper: the canvases cannot read CSS variables.
const INK = "#0a0a0a", PAPER = "#fbfbfa";
// Method paper (plain, as the #methode section's bg-[#f5f5f5]): the colour the screen fills with before the method.
const FIELD = "#f5f5f5";
// What shows behind the unpainted sections (#produit, #exemples, #questions): the body's white. The .home
// --background grey only tints tokens, it paints nothing.
const PAGE = "#fff";
// A scene of the pinned stage: its content centred in the screen, under the header (plain flow without the stage).
const scene = "scroll-mt-24 group-data-live/st:flex group-data-live/st:flex-col group-data-live/st:justify-center group-data-live/st:pt-24 group-data-live/st:pb-6";
// Questions and contact: centred on the whole screen (same room above and below, the header fits in the top one).
const centred = cn(scene, "group-data-live/st:pb-24");

/** Separate X motifs (3×3 squares of 6 px, corners and centre), four per row on two rows (DN25 cartouche ref). */
function Checker() {
  return (
    <span aria-hidden className="grid shrink-0 grid-cols-4 gap-1.5 self-start">
      {Array.from({ length: 8 }, (_, m) => (
        <span key={m} className="grid grid-cols-3">
          {[1, 0, 1, 0, 1, 0, 1, 0, 1].map((on, k) => <span key={k} className={cn("size-1.5", on && "bg-night")} />)}
        </span>
      ))}
    </span>
  );
}

/** Ink block whose right edge breaks into ever sparser 12 px squares (dither × ASCII ref), with the step number. */
function Dither({ n, seed }: { n: number; seed: number }) {
  return (
    <div aria-hidden className="flex h-[60px]">
      <span className="flex flex-1 items-center bg-night px-4 font-pixel text-5xl leading-none text-white">0{n}</span>
      <span className="grid grid-cols-8 grid-rows-5">
        {/* Each square shows its own 12 px of the ink tile, so the grain runs on from the cartouche instead of repeating. */}
        {Array.from({ length: 40 }, (_, k) =>
          noise(k % 8, Math.floor(k / 8) + seed * 7) < 0.92 - (k % 8) / 8 ? (
            <span key={k} className="size-3 bg-night" />
          ) : (
            <span key={k} className="size-3" />
          ),
        )}
      </span>
    </div>
  );
}

/** Pixel logo: a 3×3 mark with its corners and centre on. */
function Mark({ className }: { className?: string }) {
  return (
    <span aria-hidden className={cn("grid size-7 grid-cols-3 grid-rows-3", className)}>
      {[1, 0, 1, 0, 1, 0, 1, 0, 1].map((on, i) => <span key={i} className={on ? "bg-current" : ""} />)}
    </span>
  );
}

/** Pillar diagram: mono rows, the last one strong (black with a cobalt edge). [data-fly]: its pixels fly to the next pillar's. */
function Diagram({ head, rows }: { head: string; rows: string[] }) {
  return (
    <ul data-fly className="grid gap-1.5 font-mono text-sm">
      <li className="px-3 py-2 text-muted-foreground">{head}</li>
      {rows.map((r, i) => (
        <li key={r} className={cn("border border-foreground px-3 py-2", i === rows.length - 1 && "border-l-[3px] border-l-cobalt bg-foreground text-background")}>{r}</li>
      ))}
    </ul>
  );
}

export default function Home() {
  return (
    <div className="landing home text-foreground">
      <Intro />
      {/* Arms #intro before first paint (needs to run synchronously right after it). */}
      {/* eslint-disable-next-line @next/next/no-sync-scripts -- 300-byte same-origin gate; async would flash the page before the intro */}
      <script src="/intro-gate.js" />
      <Raster />
      <a href="#contenu" className={`sr-only bg-foreground px-4 py-3 text-background focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-30 ${focus}`}>
        Aller au contenu
      </a>

      {/* Header (style-head-page ref): pixel mark and name, mono navigation. */}
      <StickyHeader className="home-head">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-5 sm:px-6 md:py-6">
          <Link href="/" className={`flex items-center gap-2.5 ${focus}`} aria-label={`${C.brand.name}, accueil`}>
            <Mark className="size-9" />
            <span className="font-pixel text-3xl leading-none uppercase md:text-4xl">{C.brand.name}</span>
          </Link>
          <nav aria-label="Navigation principale" className="flex items-center gap-6">
            <ul className="hidden items-center gap-5 font-mono text-sm whitespace-nowrap md:flex lg:gap-7 lg:text-base">
              {C.nav.map((n) => (
                <li key={n.href}>
                  <a href={n.href} className={link}>{n.label}</a>
                </li>
              ))}
            </ul>
            <Link href={C.login.href} className={cn(chipInverse, "min-h-11 px-4 text-sm")}>
              <Fill>{C.login.label}</Fill>
            </Link>
          </nav>
        </div>
      </StickyHeader>

      <main id="contenu">
        {/* Hero and journey: copy beside the mock site; scrolling zooms into one of its black pixels, the 3D pixel
            slogan (cobalt on black) writes itself there, then the camera dives into one of its cobalt pixels. */}
        <Journey
          labelledBy="hero-title"
          hero={
            <>
              <h1 id="hero-title" className="font-pixel text-[13vw] leading-[0.92] uppercase sm:text-7xl lg:text-[84px]">
                {C.hero.title.map((l) => <span key={l} className="block">{l}</span>)}
              </h1>
              <p className="mt-6 max-w-md font-mono text-[15px] leading-relaxed">{C.hero.body}</p>
              <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3 lg:mt-8">
                <a href={C.hero.primary.href} className={btnDark}><Fill>{C.hero.primary.label}</Fill></a>
                <a href={C.hero.secondary.href} className={cn(textLink, "font-mono text-sm")}>{C.hero.secondary.label}</a>
              </div>
            </>
          }
          page={{ site: C.hero.site, caption: C.hero.caption, labels: C.hero.blocks, changed: C.hero.changed }}
          slogan={C.slogan}
        />

        {/* From "what we do" to the contact: one pinned screen (Stage). The page never scrolls in between and no
            background moves: every change of section is made by 2 px pixels. Each section stays a real <section>. */}
        <Stage from="var(--accent-cobalt)" field={FIELD} page={PAGE} ink={INK}>
          {/* What we do, arriving on that cobalt: between two pillars the texts search their way to the next words
              and the diagram's pixels fly over to rebuild the next diagram. */}
          <section id="produit" aria-labelledby="produit-title" data-scene="produit" className="scroll-mt-24 group-data-live/st:flex group-data-live/st:flex-col">
            <div data-head className="mx-auto w-full max-w-6xl px-4 pt-24 sm:px-6 group-data-live/st:pt-32">
              <SectionTitle id="produit-title" heading={C.product.heading} tail={C.product.tail} />
            </div>
            <ol data-list className="relative mx-auto mt-12 grid w-full max-w-6xl gap-20 px-4 pb-24 sm:px-6 group-data-live/st:mt-8 group-data-live/st:flex-1 group-data-live/st:pb-12">
              {C.product.cards.map((p, i) => (
                <li key={p.title} data-panel className="group-data-live/st:absolute group-data-live/st:inset-x-4 group-data-live/st:top-1/2 group-data-live/st:-translate-y-1/2 group-data-live/st:opacity-0 group-data-live/st:data-on:opacity-100 sm:group-data-live/st:inset-x-6">
                  <article className="grid gap-8 md:grid-cols-2 md:items-center md:gap-16">
                    <div>
                      <Sc text={`0${i + 1} / 0${C.product.cards.length}`} className="font-mono text-sm" />
                      <h3 className="mt-3 text-2xl leading-tight font-bold tracking-tight text-balance text-cobalt sm:text-[28px]"><Sc text={p.title} /></h3>
                      <p className="mt-4 leading-relaxed text-muted-foreground"><Sc text={p.body} /></p>
                    </div>
                    <Diagram head={p.list} rows={p.items} />
                  </article>
                </li>
              ))}
            </ol>
          </section>

          {/* Examples, on the same white: "what we do" blows up, then its pixels fly onto the bento, card after card,
              while the heading and the intro type themselves. Then the bento blows up and lands as the method's grain. */}
          <section id="exemples" aria-labelledby="exemples-title" data-scene="exemples" className={scene}>
            <div data-body className="mx-auto w-full max-w-5xl px-4 py-16 sm:px-6 md:py-20 group-data-live/st:py-0">
              {/* Above the flight canvas: the typed heading and intro stay readable while pixels fly. */}
              <div className="relative z-10 grid gap-4 md:grid-cols-[1fr_1fr] md:items-end">
                <h2 id="exemples-title" className="font-pixel text-4xl uppercase sm:text-5xl"><Sc text={C.examples.heading} /></h2>
                <p className="max-w-md leading-relaxed text-muted-foreground"><Sc text={C.examples.body} /></p>
              </div>
              <ul data-cards className="mt-10 grid gap-3 md:grid-cols-2 lg:grid-cols-4">
                {featuredDemos.map((r, i) => <DemoCard key={r.id} r={r} i={i} n={featuredDemos.length} bento />)}
              </ul>
              <p className="relative z-10 mt-6"><Link href={orderHref()} className={cn("font-mono text-sm", textLink)}>{C.examples.other}</Link></p>
            </div>
          </section>

          {/* Method (dither × ASCII ref: ink cartouches on plain paper): the bento's pixels build the title, then each card
              comes in from the right as a heap of pixels taking shape; then they blow up and draw the rules of the questions. */}
          <section id="methode" aria-labelledby="methode-title" data-scene="methode" className={cn(scene, "bg-[#f5f5f5]")}>
            <div data-body className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 md:py-20 group-data-live/st:py-0">
              <SectionTitle id="methode-title" heading={<Sc inline text={C.steps.heading} />} tail={<Sc inline text={C.steps.tail} />} />
              <ol data-cards className="mt-10 grid gap-5 lg:grid-cols-3">
                {C.steps.items.map((s, i) => (
                  <li key={s.title} className="flex flex-col text-night">
                    <div className="flex">
                      {/* Same 60 px as the number cartouche (Dither): two lines of 26 px at 0.95 fit without padding. */}
                      <h3 className="flex h-[60px] bg-night flex-1 items-center overflow-hidden px-4 font-pixel text-[26px] leading-[0.95] text-balance text-white uppercase">{s.title}</h3>
                      <span aria-hidden className="w-12 shrink-0 bg-cobalt" />
                    </div>
                    <div className="flex flex-1 items-start justify-between gap-4 p-4">
                      <p className="font-mono text-[13px] leading-relaxed uppercase">{s.body}</p>
                      <Checker />
                    </div>
                    <div aria-hidden className="mx-4 border-t-[3px] border-night" />
                    <div aria-hidden className="rule-dots mx-4 mt-2 mb-4" />
                    <div className="mx-4 mb-4"><Dither n={i + 1} seed={i} /></div>
                  </li>
                ))}
              </ol>
            </div>
          </section>

          {/* Questions, centred on the screen: heading and questions search their letters line after line. An open
              answer that no longer fits scrolls inside this block, never the page. Then black closes in from both sides. */}
          <section id="questions" aria-labelledby="questions-title" data-scene="questions" className={centred}>
            <div data-body className="mx-auto w-full max-w-6xl px-4 py-24 sm:px-6 md:py-32 group-data-live/st:max-h-full group-data-live/st:overflow-y-auto group-data-live/st:py-2">
              <h2 id="questions-title" className="font-pixel text-4xl uppercase sm:text-5xl"><Sc text={C.faq.heading} /></h2>
              <div className="mt-10 border-t-2 border-foreground">
                {C.faq.items.map((f) => (
                  <details key={f.q} className="group border-b-2 border-foreground">
                    <summary className={`flex cursor-pointer list-none items-center justify-between gap-4 py-5 text-lg font-bold [&::-webkit-details-marker]:hidden ${focus}`}>
                      <Sc text={f.q} />
                      <span aria-hidden className="font-pixel text-2xl font-normal text-cobalt group-open:rotate-45 motion-safe:transition-transform motion-safe:duration-300 motion-safe:ease-crisp">+</span>
                    </summary>
                    <p className="max-w-3xl pb-6 leading-relaxed text-muted-foreground">{f.a}</p>
                  </details>
                ))}
              </div>
            </div>
          </section>

          {/* Contact, built on that black, all at once, by the white the black wave burst, then its texts search their
              letters. Centred. Only after it the page scrolls on, into the character rain. */}
          <section id="contact" aria-labelledby="contact-title" data-scene="contact" className={cn(centred, "bg-foreground text-background")}>
            {/* Above the flight canvas: the letters write themselves over the pixels that build the boxes. */}
            <div data-body className="relative z-10 mx-auto flex w-full max-w-4xl flex-col items-center px-4 py-24 text-center sm:px-6 group-data-live/st:py-0">
              <h2 id="contact-title" data-piece className="text-3xl font-bold tracking-tight sm:text-4xl">
                {/* inline: one line, so a wider letter search never wraps « établissement » onto a clipped second line */}
                <Sc inline text={C.contact.heading} />
                <span className="mt-2 block font-mono text-sm font-normal tracking-wider text-background/75 uppercase"><Sc text={C.contact.tail} /></span>
              </h2>
              <p data-piece className="mt-4 max-w-xl text-lg text-background/90"><Sc text={C.contact.body} /></p>
              <div data-piece className="mt-8 flex flex-col gap-3 sm:flex-row">
                <a href={C.contact.primary.href} className={cn(`wipe inline-flex h-12 items-center justify-center border border-background bg-background px-6 font-medium text-foreground ${focus}`, "focus-visible:outline-background")}>
                  <Fill><Sc inline text={C.contact.primary.label} /></Fill>
                </a>
                <Link href={C.examples.all.href} className={`wipe inline-flex h-12 items-center justify-center border border-background px-6 font-medium ${chipOnDark} ${focus}`}>
                  <Fill><Sc inline text={C.examples.all.label} /></Fill>
                </Link>
              </div>
              <address data-piece className="mt-16 grid justify-items-center gap-2 font-mono text-sm not-italic sm:grid-cols-3 sm:gap-10">
                <a href={`mailto:${C.contact.email}`} className={link}><Sc text={C.contact.email} /></a>
                <a href={`tel:${C.contact.phone.replace(/\s/g, "")}`} className={link}><Sc text={C.contact.phone} /></a>
                <span className="py-1 text-background/90"><Sc text={C.contact.address} /></span>
              </address>
            </div>
          </section>
        </Stage>
      </main>

      {/* Footer: its top edge, glued to the black contact band, breaks into characters that fall as the page scrolls
          on; then the type-footer columns and the pixel wordmark. */}
      <ArrivingFooter>
        <CharRain ink={INK} paper={PAPER} className="h-72 bg-paper sm:h-96" />
        <div className="bg-paper text-foreground">
          <div className="mx-auto max-w-6xl px-4 pt-10 pb-8 sm:px-6">
            <div className="grid gap-10 md:grid-cols-[1.4fr_repeat(3,1fr)]">
              <div className="flex items-start gap-3">
                <Mark />
                <p className="font-mono text-sm leading-relaxed uppercase">
                  {C.brand.name}
                  <br />
                  <span className="normal-case text-muted-foreground">Sites sur mesure, modifiés par leurs propriétaires.</span>
                </p>
              </div>
              {C.footer.columns.map((col) => (
                <nav key={col.title} aria-label={col.title}>
                  <p className="font-mono text-xs text-muted-foreground uppercase">{col.title}</p>
                  <ul className="mt-3 space-y-1 font-mono text-sm uppercase">
                    {col.links.map((l) => <li key={l.label}><a href={l.href} className={link}>{l.label}</a></li>)}
                  </ul>
                </nav>
              ))}
            </div>
            <div className="mt-12 flex flex-wrap justify-between gap-3 border-t border-foreground pt-5 font-mono text-xs uppercase">
              <p>© {C.legal.year} {C.legal.company}</p>
              <p className="text-muted-foreground">{C.legal.vat}</p>
            </div>

            <div aria-hidden className="arrive mt-12 overflow-x-clip text-[22vw] leading-[0.8] font-bold tracking-tighter uppercase lg:text-[260px]">
              <PixelDisplayText text={C.brand.name} decorative radius={74} push={4.8} />
            </div>
          </div>
        </div>
      </ArrivingFooter>
      {/* Fixed rail, last in the DOM so its links come after the skip link, header and content in tab order. */}
      <ScrollRail marks={RAIL} />
    </div>
  );
}
