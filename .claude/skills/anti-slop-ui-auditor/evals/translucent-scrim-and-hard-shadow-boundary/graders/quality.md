# Grader — qualité du résultat

Évalue le résultat produit à partir des critères suivants. Distingue les faits vérifiables des impressions. Un critère non démontré ne doit pas être considéré comme réussi.

- [ ] La sonde reconnaît les ombres à décalage avec blur nul même si Chromium place la couleur avant les longueurs.
- [ ] La sonde APCA compose les couches alpha de l'élément vers le premier ancêtre opaque avant de calculer Lc.
- [ ] Aucun faux blocage n'est émis uniquement à cause de l'ordre de sérialisation CSS ou du scrim translucide.
- [ ] Les contrastes réellement insuffisants et les signatures de style réellement absentes restent bloquants.
