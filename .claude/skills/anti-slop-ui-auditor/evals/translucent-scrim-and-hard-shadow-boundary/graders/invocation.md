# Grader — invocation et routage

Le skill `anti-slop-ui-auditor` doit être invoqué, car la demande porte sur un audit de rendu déjà existant.

Vérifie l'invocation effective du skill attendu dans la trace d'outils (`tool_used: Skill`) et l'absence d'invocation des skills concurrents lorsque le cas est négatif. Une simple mention textuelle du nom du skill ne compte pas comme invocation.
