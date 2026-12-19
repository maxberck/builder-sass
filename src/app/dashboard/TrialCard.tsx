import { TrialGuide } from "@/components/app/GuideBubble";
import { SitePreview } from "@/components/app/SitePreview";
import { TrialPicker } from "@/components/app/TrialPicker";
import { card, cardTitle, pillPrimary } from "@/components/ui/pills";
import { trialModels } from "@/lib/demo";
import { cn } from "@/lib/utils";

/** The client's trial site: nothing goes online, no domain, no messages. */
/** `guideStep`: the client's stored step (null = never started: the guide starts here). */
export function TrialCard({ site, guideStep }: { site: { id: string; name: string }; guideStep: number | null }) {
  return (
    <section aria-labelledby="essai" className={cn(card, "flex min-w-0 flex-col gap-5 p-5 sm:p-7")}>
      <SitePreview siteId={site.id} className="h-52 rounded-2xl border border-foreground/10 sm:h-72" />
      <div className="space-y-1">
        <h2 id="essai" className={cn(cardTitle, "text-xl sm:text-2xl")}>Site d&apos;essai — rien n&apos;est mis en ligne</h2>
        <p className="text-muted-foreground">{site.name}. Changez les textes et les styles pour voir ce que donnerait votre site.</p>
      </div>
      <ul className="mt-auto flex flex-wrap gap-1.5 pt-2 sm:gap-2">
        <li><a href={`/editor/${site.id}`} data-guide="open" className={pillPrimary}>Ouvrir l&apos;éditeur</a></li>
        <li><TrialPicker models={trialModels} /></li>
        <li><TrialGuide guideStep={guideStep} /></li>
      </ul>
    </section>
  );
}
