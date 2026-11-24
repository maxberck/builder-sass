import type { ReactNode } from "react";
import Link from "next/link";
import { ArrivingFooter, PixelDisplayText, Raster, Reveal, RevealItem, ScrollRail, StickyHeader } from "@/components/landing/motion";
import { cn } from "@/lib/utils";
import { demoHref, featuredDemos, otherDemos, wideCard } from "@/lib/demo";
import { THEMES } from "@/components/puck-blocks/themes";

/* ------------------------------------------------------------------------------------------------
 * LANDING_CONTENT: every piece of temporary business info lives here.
 * Swap brand, prices, FAQ and contact details below; the JSX never needs to change.
 * Items marked PLACEHOLDER are invented and must be replaced before going live.
 * ---------------------------------------------------------------------------------------------- */

type Cta = { label: string; href: string };
type DiagramRow = { text: string; strong?: boolean };

type LandingContent = {
  brand: { name: string; tagline: string };
  nav: Cta[];
  login: Cta;
  hero: { badge: string; lead: string; title: string; body: string; primary: Cta; secondary: Cta; note: string };
  routing: { request: string; proxy: string; target: string; caption: string };
  slogan: string;
  pillars: {
    heading: string;
    tail: string;
    items: { kicker: string; title: string; body: string; cta: Cta; diagram: DiagramRow[] }[];
  };
  // Cards themselves come from the seed files (RESTAURANTS[].showcase), so they always match the live demos.
  templates: { heading: string; tail: string; body: string; cta: string; pages: string; others: string };
  steps: { heading: string; tail: string; items: { title: string; body: string }[] };
  offers: {
    heading: string;
    tail: string;
    plans: { name: string; price: string; period: string; cta: Cta; highlighted?: boolean }[];
    rows: { group: string; label: string; values: string[] }[];
    footnote: string;
  };
  faq: { heading: string; tail: string; items: { q: string; a: string }[] };
  contact: { heading: string; tail: string; body: string; email: string; phone: string; address: string; primary: Cta; secondary: Cta };
  legal: { company: string; vat: string; year: number; links: Cta[] };
};

const LANDING_CONTENT: LandingContent = {
  brand: { name: "Socle", tagline: "Studio de sites B2B" }, // PLACEHOLDER brand name
  nav: [
    { label: "produit", href: "#produit" },
    { label: "modèles", href: "#modeles" },
    { label: "méthode", href: "#methode" },
    { label: "offres", href: "#offres" },
    { label: "faq", href: "#faq" },
  ],
  login: { label: "connexion", href: "/login" },
  hero: {
    badge: "Sites clients",
    lead: "Livrés sur leur propre domaine,",
    title: "modifiables sans rien casser.",
    body: "Vous construisez le site avec nos blocs. Votre client modifie ses textes et ses images dans un éditeur encadré. Le site répond sur son propre nom de domaine, jamais sur un sous-domaine.",
    primary: { label: "Essayer l’éditeur démo", href: "/editor/demo-site" },
    secondary: { label: "Ouvrir le tableau de bord", href: "/dashboard" },
    note: "Connexion requise · compte de démonstration sur demande",
  },
  routing: {
    request: "www.boulangerie-dupont.be",
    proxy: "lecture de l’en-tête host",
    target: "/_sites/www.boulangerie-dupont.be",
    caption: "Chaque domaine client pointe vers la plateforme ; la page servie dépend uniquement du domaine demandé.",
  },
  slogan: "Leur domaine. Vos blocs.",
  templates: {
    heading: "Vingt-cinq restaurants, vingt-cinq structures",
    tail: "même bibliothèque.",
    body: "Ces sites partagent la même bibliothèque de blocs. Ce qui change : l’en-tête, la construction de l’ouverture, le rythme des sections et le pied de page, pas seulement la couleur. Neuf d’entre eux ci-dessous, chacun en lecture seule avec ses quatre pages.",
    others: "Les autres démos :",
    cta: "voir la démo",
    pages: "accueil · carte · maison · réserver",
  },
  pillars: {
    heading: "Ce que fait la plateforme",
    tail: "en quatre pièces.",
    items: [
      {
        kicker: "Domaines · A + CNAME",
        title: "Le site de votre client vit-il vraiment chez lui ?",
        body: "Votre client garde son nom de domaine chez son registrar. Il ajoute deux enregistrements DNS, et son site s’affiche à sa propre adresse, sans sous-domaine de la plateforme visible nulle part.",
        cta: { label: "domaines", href: "/dashboard" },
        diagram: [
          { text: "A      @    → 203.0.113.10" },
          { text: "CNAME  www  → app.socle.be" },
          { text: "statut : vérifié", strong: true },
        ],
      },
      {
        kicker: "Éditeur · glisser-déposer encadré",
        title: "Votre client peut-il modifier sans tout casser ?",
        body: "En-tête et pied de page sont verrouillés : on modifie leurs liens, on ne les supprime pas. Les sections se déplacent librement, mais l’ajout se limite aux catégories de blocs que vous avez autorisées.",
        cta: { label: "éditeur démo", href: "/editor/demo-site" },
        diagram: [
          { text: "Navbar        verrouillé", strong: true },
          { text: "Hero          déplaçable" },
          { text: "Galerie       déplaçable" },
          { text: "Footer        verrouillé", strong: true },
        ],
      },
      {
        kicker: "Blocs · bibliothèque réutilisable",
        title: "Pourquoi repartir de zéro à chaque client ?",
        body: "Chaque bloc (hero, galerie, produits, formulaire de contact) est un composant typé, aux couleurs du thème du site. Vous l’importez une fois, puis vous le réutilisez sur tous les projets.",
        cta: { label: "voir les blocs", href: "/editor/demo-site" },
        diagram: [
          { text: "ShowcaseHero   ton : défaut" },
          { text: "Gallery        mise en avant" },
          { text: "ProductGrid    ton : atténué" },
          { text: "ContactForm    ton : primaire", strong: true },
        ],
      },
      {
        kicker: "Prospection · OpenStreetMap",
        title: "Quelles entreprises de votre ville ont besoin d’un nouveau site ?",
        body: "Indiquez un secteur et une ville. La plateforme liste les entreprises publiques, vérifie HTTPS, l’affichage mobile et l’année du copyright, puis attribue une note. En dessous de 50, c’est un prospect prioritaire.",
        cta: { label: "prospection", href: "/admin/scraper" },
        diagram: [
          { text: "Plomberie Lambert   score 22", strong: true },
          { text: "Garage du Centre    score 41", strong: true },
          { text: "Fleurs & Co         score 78" },
        ],
      },
    ],
  },
  steps: {
    heading: "La méthode",
    tail: "en trois étapes.",
    items: [
      { title: "Repérer", body: "Lancez une recherche par secteur et par ville, puis triez les entreprises par note technique." },
      { title: "Construire", body: "Assemblez le site à partir de la bibliothèque de blocs, aux couleurs du client." },
      { title: "Livrer", body: "Connectez le domaine du client et donnez-lui un accès limité à l’éditeur." },
    ],
  },
  offers: {
    heading: "Les offres",
    tail: "sans engagement.",
    // PLACEHOLDER prices: replace with your real pricing.
    plans: [
      { name: "Indépendant", price: "29 €", period: "par mois, HTVA", cta: { label: "Commencer", href: "/login" } },
      { name: "Agence", price: "89 €", period: "par mois, HTVA", cta: { label: "Commencer", href: "/login" }, highlighted: true },
    ],
    rows: [
      { group: "Sites", label: "Sites clients", values: ["3", "25"] },
      { group: "Sites", label: "Domaines personnalisés", values: ["1 par site", "Illimités"] },
      { group: "Éditeur", label: "Accès client encadré", values: ["Oui", "Oui"] },
      { group: "Éditeur", label: "Blocs réservés à l’agence", values: ["Non", "Oui"] },
      { group: "Prospection", label: "Recherches par mois", values: ["10", "200"] },
      { group: "Prospection", label: "Audit technique des sites", values: ["Oui", "Oui"] },
      { group: "Support", label: "Assistance", values: ["E-mail", "E-mail et téléphone"] },
    ],
    footnote: "Prix indicatifs en euros, TVA belge non comprise. Résiliable chaque mois.",
  },
  faq: {
    heading: "Questions",
    tail: "fréquentes.",
    items: [
      { q: "Pourquoi pas de sous-domaine ?", a: "Un sous-domaine de plateforme affaiblit la marque de votre client et son référencement. Ici, chaque site est servi uniquement sur le domaine qui lui appartient." },
      { q: "Mon client peut-il casser la mise en page ?", a: "Non. L’en-tête et le pied de page ne peuvent être ni supprimés ni déplacés, et seuls les blocs que vous avez autorisés apparaissent dans le panneau d’ajout." },
      { q: "D’où viennent les données de prospection ?", a: "D’OpenStreetMap et des pages publiques des sites audités. Aucune API payante, aucune donnée privée." },
      { q: "Qui héberge les sites ?", a: "La plateforme. Votre client garde la propriété de son nom de domaine et peut le rediriger ailleurs à tout moment." },
    ],
  },
  contact: {
    heading: "Parlons de",
    tail: "votre agence.",
    body: "Une démonstration de 20 minutes, avec vos propres prospects.",
    email: "bonjour@socle.be", // PLACEHOLDER
    phone: "+32 2 000 00 00", // PLACEHOLDER
    address: "Bruxelles, Belgique", // PLACEHOLDER
    primary: { label: "Se connecter", href: "/login" },
    secondary: { label: "Essayer l’éditeur démo", href: "/editor/demo-site" },
  },
  legal: {
    company: "Socle SRL", // PLACEHOLDER
    vat: "TVA BE 0000.000.000", // PLACEHOLDER
    year: 2026,
    links: [
      { label: "mentions légales", href: "#" },
      { label: "confidentialité", href: "#" },
    ],
  },
};

/* ---------------------------------------------------------------------------------------------- */

const C = LANDING_CONTENT;
// Scroll-rail marks: heading ids below, labels from the copy above.
const RAIL = [
  { id: "hero-title", label: C.brand.name },
  { id: "produit-title", label: C.pillars.heading },
  { id: "modeles-title", label: C.templates.heading },
  { id: "methode-title", label: C.steps.heading },
  { id: "offres-title", label: C.offers.heading },
  { id: "faq-title", label: C.faq.heading },
  { id: "contact-title", label: `${C.contact.heading} ${C.contact.tail}` },
];
const focus = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current";
// `wipe` (globals.css): left-to-right inverted fill on hover/focus, 2px press inset. Wrap the label in <Fill>.
// `--wipe` sets the fill colour, `--wipe-ink` the text on it (defaults: foreground / background).
const chip = `wipe inline-flex items-center gap-1.5 min-h-7 border border-current px-2 py-0.5 font-mono text-xs lowercase ${focus}`;
const chipOnDark = "[--wipe:var(--background)] [--wipe-ink:var(--foreground)]";
const chipInverse = cn(chip, "bg-foreground text-background", chipOnDark);
const btnDark = `wipe inline-flex h-12 items-center justify-center border border-foreground bg-foreground px-6 font-medium text-background [--wipe:var(--background)] [--wipe-ink:var(--foreground)] ${focus}`;
const btnLine = `wipe inline-flex h-12 items-center justify-center border border-foreground px-6 font-medium ${focus}`;
const link = `draw inline-block w-fit py-1 ${focus}`;

/** Label of a `wipe` control, plus its inverted twin that the fill reveals. */
function Fill({ children }: { children: ReactNode }) {
  return (
    <>
      {children}
      <span aria-hidden className="wipe-fill">{children}</span>
    </>
  );
}

function SectionTitle({ id, heading, tail, invert }: { id: string; heading: string; tail: string; invert?: boolean }) {
  return (
    <h2 id={id} className="text-3xl font-bold tracking-tight text-cobalt sm:text-4xl">
      {heading}{" "}
      <span className={`font-mono text-sm font-normal uppercase tracking-wider ${invert ? "text-background/75" : "text-muted-foreground"}`}>
        {tail}
      </span>
    </h2>
  );
}

function Diagram({ rows }: { rows: DiagramRow[] }) {
  return (
    <div aria-hidden className="border border-foreground font-mono text-xs sm:text-sm">
      <div className="flex items-center gap-2 border-b border-foreground px-3 py-1.5">
        <span className="size-2 bg-cobalt" />
        <span>socle://</span>
      </div>
      <ul className="divide-y divide-foreground/15">
        {rows.map((r) => (
          <RevealItem key={r.text} kind="wipe" className={`whitespace-pre px-3 py-2 ${r.strong ? "bg-foreground text-background shadow-[inset_3px_0_0_var(--accent-cobalt)]" : ""}`}>
            {r.text}
          </RevealItem>
        ))}
      </ul>
    </div>
  );
}

export default function Home() {
  return (
    <div className="landing text-foreground">
      <Raster />
      <ScrollRail marks={RAIL} />
      <a href="#contenu" className={`sr-only bg-foreground px-4 py-3 text-background focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-10 ${focus}`}>
        Aller au contenu
      </a>

      {/* Header */}
      <StickyHeader>
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-5 sm:px-6">
        <Link href="/" className={`flex items-center gap-2.5 ${focus}`} aria-label={`${C.brand.name}, accueil`}>
          <span aria-hidden className="grid size-8 place-items-center bg-foreground">
            <span className="h-3 w-5 border-2 border-t-0 border-background" />
          </span>
          <span className="text-lg font-bold uppercase tracking-tight">{C.brand.name}</span>
        </Link>
        <nav aria-label="Navigation principale" className="flex items-center gap-2">
          <ul className="hidden items-center gap-2 md:flex">
            {C.nav.map((n) => (
              <li key={n.href}>
                <a href={n.href} className={chip}>
                  <Fill>
                    <span aria-hidden className="text-cobalt">/</span>
                    {n.label}
                  </Fill>
                </a>
              </li>
            ))}
          </ul>
          <Link href={C.login.href} className={chipInverse}>
            <Fill>{C.login.label}</Fill>
          </Link>
        </nav>
      </div>
      </StickyHeader>

      <main id="contenu">
        {/* Hero */}
        <section aria-labelledby="hero-title" className="mx-auto grid max-w-6xl gap-12 px-4 pt-12 pb-20 sm:px-6 md:pt-20 lg:grid-cols-[1.25fr_1fr] lg:items-end">
          <div>
            <p className="flex w-fit items-center gap-2 bg-foreground px-2 py-1 font-mono text-xs uppercase tracking-wider text-background sm:text-sm">
              <span aria-hidden className="size-1.5 bg-cobalt" />
              {C.hero.badge}
            </p>
            <h1 id="hero-title" className="mt-4 text-4xl text-cobalt leading-[1.05] font-bold tracking-tight text-balance sm:text-6xl">
              <span className="mb-4 block font-mono text-xs text-foreground leading-normal font-normal tracking-wider uppercase sm:text-sm">{C.hero.lead}</span>
              {C.hero.title}
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted-foreground">{C.hero.body}</p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link href={C.hero.primary.href} className={btnDark}><Fill>{C.hero.primary.label}</Fill></Link>
              <Link href={C.hero.secondary.href} className={btnLine}><Fill>{C.hero.secondary.label}</Fill></Link>
            </div>
            <p className="mt-4 text-sm text-muted-foreground">{C.hero.note}</p>
          </div>

          <figure className="font-mono text-xs sm:text-sm">
            {/* Request path draws step by step: box, line, box, line, box. */}
            <Reveal stagger={0.16}>
              <ol className="space-y-0">
                <RevealItem kind="wipe" className="border border-foreground px-3 py-3">
                  <span className="text-muted-foreground">GET </span>https://{C.routing.request}
                </RevealItem>
                <RevealItem kind="draw" aria-hidden className="ml-6 h-8 border-l border-dashed border-foreground" />
                <RevealItem kind="wipe" className="flex items-center gap-3 bg-foreground px-3 py-3 text-background">
                  <span aria-hidden className="pulse size-2 shrink-0 bg-cobalt" />
                  proxy · {C.routing.proxy}
                </RevealItem>
                <RevealItem kind="draw" aria-hidden className="ml-6 h-8 border-l border-dashed border-foreground" />
                <RevealItem kind="wipe" className="border border-foreground px-3 py-3 break-all">{C.routing.target}</RevealItem>
              </ol>
            </Reveal>
            <figcaption className="mt-4 font-sans text-sm text-muted-foreground">{C.routing.caption}</figcaption>
          </figure>
        </section>

        {/* Pixel-matrix slogan: canvas on mouse devices, real heading for screen readers */}
        <div className="mx-auto max-w-6xl px-4 pb-8 text-[13vw] leading-none font-bold tracking-tighter sm:px-6 lg:text-[150px]">
          <PixelDisplayText text={C.slogan} />
        </div>

        {/* Pillars */}
        <section id="produit" aria-labelledby="produit-title" className="mx-auto max-w-6xl scroll-mt-24 px-4 py-24 sm:px-6 md:py-32">
          <SectionTitle id="produit-title" heading={C.pillars.heading} tail={C.pillars.tail} />
          <div className="mt-16 space-y-20 md:space-y-28">
            {C.pillars.items.map((p, i) => (
              <Reveal key={p.kicker} stagger={0.08}>
              <article className="grid gap-8 md:grid-cols-2 md:items-center md:gap-16">
                <div className={i % 2 ? "md:order-2" : ""}>
                  <p className="font-mono text-xs uppercase tracking-wider text-muted-foreground">{p.kicker}</p>
                  <h3 className="mt-3 text-2xl leading-tight font-bold text-cobalt tracking-tight sm:text-[28px]">{p.title}</h3>
                  <p className="mt-4 leading-relaxed text-muted-foreground">{p.body}</p>
                  <Link href={p.cta.href} className={`${chip} mt-5`}>
                    <Fill>
                      <span aria-hidden className="text-cobalt">/</span>
                      {p.cta.label}
                    </Fill>
                  </Link>
                </div>
                <Diagram rows={p.diagram} />
              </article>
              </Reveal>
            ))}
          </div>
        </section>

        {/* Template showcase: curated demos (featuredDemos), the others linked in one line below */}
        <section id="modeles" aria-labelledby="modeles-title" className="mx-auto max-w-6xl scroll-mt-24 px-4 pb-24 sm:px-6 md:pb-32">
          <SectionTitle id="modeles-title" heading={C.templates.heading} tail={C.templates.tail} />
          <p className="mt-4 max-w-2xl leading-relaxed text-muted-foreground">{C.templates.body}</p>
          <Reveal stagger={0.08}>
          <ul className="mt-12 grid gap-px border border-foreground bg-foreground md:grid-cols-2 lg:grid-cols-3">
            {featuredDemos.map((r, i) => {
              const t = THEMES[r.theme] as Record<string, string>;
              // Wide cards per breakpoint so neither the 2- nor the 3-column grid leaves an empty cell (wideCard, demo.test.ts).
              const w = wideCard(i, featuredDemos.length);
              return (
                <RevealItem key={r.id} className={cn("flex flex-col bg-background", w.md && "md:col-span-2 md:flex-row", w.md && !w.lg && "lg:col-span-1 lg:flex-col", w.lg && !w.md && "lg:col-span-2 lg:flex-row")}>
                  {/* eslint-disable-next-line @next/next/no-img-element -- Unsplash, next/image hosts not configured */}
                  <img
                    src={r.showcase.heroImage}
                    alt=""
                    loading="lazy"
                    className={cn("aspect-[4/3] w-full object-cover", w.md && "md:aspect-auto md:w-1/2", w.md && !w.lg && "lg:aspect-[4/3] lg:w-full", w.lg && !w.md && "lg:aspect-auto lg:w-1/2")}
                  />
                  <div className="flex flex-1 flex-col gap-3 p-6">
                    <p className="font-mono text-xs uppercase tracking-wider text-muted-foreground">{r.showcase.style}</p>
                    <h3 className="text-xl font-bold tracking-tight">{r.name}</h3>
                    <p className="leading-relaxed text-muted-foreground">{r.showcase.character}</p>
                    <div aria-hidden className="flex border border-foreground">
                      {(["--background", "--foreground", "--primary", "--muted"] as const).map((v) => (
                        <span key={v} className="h-6 flex-1" style={{ background: t[v] }} />
                      ))}
                    </div>
                    <p className="font-mono text-xs text-muted-foreground">{C.templates.pages}</p>
                    <Link href={demoHref(r)} className={`${chip} mt-auto self-start`} aria-label={`${C.templates.cta} : ${r.name}`}>
                      <Fill>
                        <span aria-hidden className="text-cobalt">/</span>
                        {C.templates.cta}
                      </Fill>
                    </Link>
                  </div>
                </RevealItem>
              );
            })}
          </ul>
          </Reveal>
          <p className="mt-8 max-w-4xl font-mono text-xs leading-loose text-muted-foreground">
            {C.templates.others}{" "}
            {otherDemos.map((r, i) => (
              <span key={r.id}>
                {i > 0 && " · "}
                <Link href={demoHref(r)} className={`underline underline-offset-4 hover:text-foreground ${focus}`}>{r.name}</Link>
              </span>
            ))}
          </p>
        </section>

        {/* Steps */}
        <section id="methode" aria-labelledby="methode-title" className="scroll-mt-24 border-y border-foreground">
          <div className="mx-auto max-w-6xl px-4 py-24 sm:px-6">
            <SectionTitle id="methode-title" heading={C.steps.heading} tail={C.steps.tail} />
            <Reveal stagger={0.1}>
            <ol className="mt-12 grid border-foreground md:grid-cols-3 md:border-l">
              {C.steps.items.map((s, i) => (
                <RevealItem key={s.title} className="border-t border-foreground py-6 md:border-t-0 md:border-r md:px-6 md:py-2">
                  <span className="font-mono text-sm">0{i + 1}</span>
                  <h3 className="mt-3 text-xl font-bold">{s.title}</h3>
                  <p className="mt-2 leading-relaxed text-muted-foreground">{s.body}</p>
                </RevealItem>
              ))}
            </ol>
            </Reveal>
          </div>
        </section>

        {/* Offers */}
        <section id="offres" aria-labelledby="offres-title" className="mx-auto max-w-6xl scroll-mt-24 px-4 py-24 sm:px-6 md:py-32">
          <SectionTitle id="offres-title" heading={C.offers.heading} tail={C.offers.tail} />
          <Reveal className="mt-12 overflow-x-auto">
            <table className="w-full min-w-[340px] border-collapse text-left text-sm">
              <caption className="sr-only">Comparaison des offres</caption>
              <thead>
                <tr>
                  <td className="w-1/3 sm:w-2/5" />
                  {C.offers.plans.map((p) => (
                    <th key={p.name} scope="col" className={`p-2 align-bottom font-normal sm:p-4 ${p.highlighted ? "bg-foreground text-background" : "border border-foreground"}`}>
                      <span className="block font-mono text-xs uppercase tracking-wider">{p.name}</span>
                      <span className="mt-2 block text-2xl font-bold sm:text-3xl">{p.price}</span>
                      <span className={`block text-xs ${p.highlighted ? "text-background/75" : "text-muted-foreground"}`}>{p.period}</span>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {C.offers.rows.map((r, i) => (
                  <tr key={r.label} className="border-b border-foreground/15">
                    <th scope="row" className="py-3 pr-4 font-normal">
                      {(i === 0 || C.offers.rows[i - 1].group !== r.group) && (
                        <span className="mb-1 block font-mono text-xs uppercase tracking-wider text-muted-foreground">{r.group}</span>
                      )}
                      {r.label}
                    </th>
                    {r.values.map((v, j) => (
                      <td key={j} className="px-2 py-3 align-bottom sm:px-4">{v}</td>
                    ))}
                  </tr>
                ))}
                <tr>
                  <td />
                  {C.offers.plans.map((p) => (
                    <td key={p.name} className="px-2 pt-6 sm:px-4">
                      <Link href={p.cta.href} className={`${p.highlighted ? btnDark : btnLine} w-full !px-2`}>
                        <Fill>
                          {p.cta.label}
                          <span className="sr-only"> avec l’offre {p.name}</span>
                        </Fill>
                      </Link>
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </Reveal>
          <p className="mt-6 text-sm text-muted-foreground">{C.offers.footnote}</p>
        </section>

        {/* FAQ */}
        <section id="faq" aria-labelledby="faq-title" className="mx-auto max-w-6xl scroll-mt-24 px-4 pb-24 sm:px-6 md:pb-32">
          <SectionTitle id="faq-title" heading={C.faq.heading} tail={C.faq.tail} />
          <Reveal className="mt-10 border-t border-foreground">
            {C.faq.items.map((f) => (
              <details key={f.q} className="group border-b border-foreground">
                <summary className={`flex cursor-pointer list-none items-center justify-between gap-4 py-5 text-lg font-bold [&::-webkit-details-marker]:hidden ${focus}`}>
                  <span className="text-cobalt">{f.q}</span>
                  <span aria-hidden className="font-mono text-xl font-normal group-open:rotate-45 motion-safe:transition-transform motion-safe:duration-300 motion-safe:ease-crisp">+</span>
                </summary>
                <p className="max-w-3xl pb-6 leading-relaxed text-muted-foreground">{f.a}</p>
              </details>
            ))}
          </Reveal>
        </section>
      </main>

      {/* Contact + footer */}
      <ArrivingFooter aria-labelledby="contact-title" className="bg-foreground text-background">
        <div className="mx-auto max-w-6xl px-4 pt-20 pb-10 sm:px-6">
          <SectionTitle id="contact-title" heading={C.contact.heading} tail={C.contact.tail} invert />
          <p className="mt-4 max-w-xl text-lg text-background/75">{C.contact.body}</p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link href={C.contact.primary.href} className={`wipe inline-flex h-12 items-center justify-center border border-background bg-background px-6 font-medium text-foreground ${focus}`}>
              <Fill>{C.contact.primary.label}</Fill>
            </Link>
            <Link href={C.contact.secondary.href} className={`wipe inline-flex h-12 items-center justify-center border border-background px-6 font-medium ${chipOnDark} ${focus}`}>
              <Fill>{C.contact.secondary.label}</Fill>
            </Link>
          </div>

          <address className="mt-16 grid gap-2 font-mono text-sm not-italic sm:grid-cols-3">
            <a href={`mailto:${C.contact.email}`} className={link}>{C.contact.email}</a>
            <a href={`tel:${C.contact.phone.replace(/\s/g, "")}`} className={link}>{C.contact.phone}</a>
            <span className="text-background/75">{C.contact.address}</span>
          </address>

          <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-background/25 pt-6 text-xs text-background/75">
            <ul className="flex gap-2">
              {C.legal.links.map((l) => (
                <li key={l.label}>
                  <a href={l.href} className={cn(chip, chipOnDark)}><Fill>{l.label}</Fill></a>
                </li>
              ))}
            </ul>
            <p>© {C.legal.year} {C.legal.company} · {C.legal.vat}</p>
          </div>

          <div aria-hidden className="arrive mt-12 text-[22vw] leading-[0.8] font-bold tracking-tighter uppercase lg:text-[260px]">
            <PixelDisplayText text={C.brand.name} decorative radius={74} push={4.8} />
          </div>
        </div>
      </ArrivingFooter>
    </div>
  );
}
