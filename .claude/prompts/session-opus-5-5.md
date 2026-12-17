# Gabarit de session — Claude Opus 5.5

À utiliser après avoir choisi le modèle et l'effort dans Claude Code. Remplace les champs entre crochets et supprime l'option d'exécution qui ne correspond pas à la tâche.

<task>
[Décris en 2 à 3 phrases l'objectif précis, la route ou la cible exacte et l'état final attendu.]
</task>

<context>
Fichiers de référence : @[chemin-fichier-1] @[chemin-fichier-2]
Route locale de prévisualisation : http://localhost:3000/[route]
</context>

<pasted_content id="k7m2">
[Colle ici un brief client, du contenu web ou des notes externes. Supprime entièrement ce bloc s'il n'y a pas de contenu externe.]
</pasted_content>

<execution_mode>
<!-- Option A — création UI, landing ou site complet -->
Be ambitious : livre une implémentation complète avec une identité visuelle distinctive, une micro-copy naturelle dans le vocabulaire de l'utilisateur final, un responsive vérifié sur les viewports du projet, un focus clavier visible, le respect de prefers-reduced-motion et des contrastes WCAG/APCA validés. Si le brief laisse un axe libre, prends un parti pris cohérent plutôt qu'un style générique.

<!-- Option B — correction de bug ou évolution ciblée -->
Portée stricte : modifie uniquement ce qui est nécessaire pour résoudre le problème décrit. N'ajoute ni refactor adjacent, ni abstraction, ni fichier hors périmètre.
</execution_mode>

<verification>
1. Exécute les tests et commandes de vérification réellement définis dans ce dépôt (consulte package.json avant de choisir les commandes).
2. Pour une modification d'interface, audite le rendu via anti-slop-ui-auditor avec les chemins sur disque des specs et l'URL de prévisualisation.
3. Corrige les causes racines des blocages et relance l'audit, au maximum trois cycles. Au-delà, rapporte les blocages persistants sans prétendre que le travail est terminé.
</verification>

<delivery>
Commence le bilan final par le résultat concret : fichiers modifiés, vérifications réussies, échecs et éléments non testés. Ne termine pas une mise à jour intermédiaire par une simple liste d'étapes futures : si du travail reste possible, poursuis avec l'appel d'outil suivant. Respecte strictement la portée de la tâche.
</delivery>
