// Pure on purpose (no Prisma, no server-only): client components import GUIDE_STEPS.
export type GuideStepId = "open" | "select" | "carousel" | "undo" | "text" | "theme" | "pages" | "phone" | "publish" | "restore";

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
