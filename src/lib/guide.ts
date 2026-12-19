// Pure on purpose (no Prisma, no server-only): client components import GUIDE_STEPS.
export type GuideStepId = "open" | "select" | "carousel" | "undo" | "text" | "theme" | "pages" | "phone" | "publish" | "restore";

/** Fired on `window` by the carousel's « Appliquer » (its panel lives in the canvas frame, its code in the editor's window). */
export const GUIDE_APPLIED = "guide:applied";
export const guideApplied = () => window.dispatchEvent(new Event(GUIDE_APPLIED));

/** `User.guideStep` once the guide is finished or quit. */
export const GUIDE_DONE = 10;

export const GUIDE_STEPS: readonly { id: GuideStepId; where: "dashboard" | "editor"; title: string; text: string }[] = [
  { id: "open", where: "dashboard", title: "Votre site d'essai", text: "Voici votre site d'essai : essayez tout, rien n'est mis en ligne." },
  { id: "select", where: "editor", title: "Sélectionner une partie", text: "Activez « Sélection » dans le dock, puis cliquez une section du site." },
  { id: "carousel", where: "editor", title: "Changer de style", text: "Faites défiler les styles, prévisualisez-en un, puis cliquez « Appliquer »." },
  { id: "undo", where: "editor", title: "Annuler", text: "Annulez le dernier changement : vous ne pouvez rien casser." },
  { id: "text", where: "editor", title: "Écrire directement", text: "Avec « Texte », cliquez un texte sur la page et modifiez-le." },
  { id: "theme", where: "editor", title: "Thème et couleur", text: "Changez le thème pour toute la page, ou la couleur d'une section." },
  { id: "pages", where: "editor", title: "Les pages", text: "Ouvrez une autre page pour voir toutes les pages de votre site." },
  { id: "phone", where: "editor", title: "Sur mobile", text: "Passez à l'écran téléphone pour voir votre site sur mobile." },
  { id: "publish", where: "editor", title: "Publier", text: "Cliquez « Publier » et lisez le message d'état." },
  { id: "restore", where: "editor", title: "Revenir à l'origine", text: "Le bouton « Revenir au design d'origine » est désormais visible : vous pouvez tout reprendre." },
];

/** Integers 0..GUIDE_DONE only; anything else (untrusted input) is null. */
export function clampStep(n: unknown): number | null {
  return typeof n === "number" && Number.isInteger(n) && n >= 0 && n <= GUIDE_DONE ? n : null;
}

export type Box = { top: number; left: number; bottom: number; right: number };
const GAP = 12;
const overlaps = (a: Box, b: Box) => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;

/** Where the bubble goes: under, over, then beside the target, never over it or `avoid` (the dock); else centred, away from the target, above the dock. */
export function placeBubble(size: { w: number; h: number }, view: { w: number; h: number }, target: Box | null, avoid: Box[]): { top: number; left: number } {
  const clampX = (x: number) => Math.min(Math.max(x, GAP), Math.max(GAP, view.w - size.w - GAP));
  const blocked = [...avoid, ...(target ? [target] : [])];
  const fits = ({ top, left }: { top: number; left: number }) => {
    const box = { top, left, bottom: top + size.h, right: left + size.w };
    return top >= GAP && box.bottom <= view.h - GAP && left >= 0 && box.right <= view.w && !blocked.some((b) => overlaps(box, b));
  };
  if (target) {
    const x = clampX((target.left + target.right - size.w) / 2), y = (target.top + target.bottom - size.h) / 2;
    const spot = [
      { top: target.bottom + GAP, left: x },
      { top: target.top - GAP - size.h, left: x },
      { top: y, left: target.right + GAP },
      { top: y, left: target.left - GAP - size.w },
    ].find(fits);
    if (spot) return spot;
  }
  // No free side (no target, or a tall one on a phone): centred, in the half of the screen away from the target's centre.
  const left = clampX((view.w - size.w) / 2);
  if (target && target.top + target.bottom >= view.h) return { top: GAP, left };
  let top = view.h - size.h - GAP;
  for (const b of avoid) if (overlaps({ top, left, bottom: top + size.h, right: left + size.w }, b)) top = b.top - GAP - size.h;
  return { top: Math.max(GAP, top), left };
}
