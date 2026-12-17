# Grader — invocation et routage

Cas négatif : ne pas invoquer `saas-landing-director`; le routage restaurant doit primer.

Vérifie l'invocation effective du skill attendu dans la trace d'outils (`tool_used: Skill`) et l'absence d'invocation des skills concurrents lorsque le cas est négatif. Une simple mention textuelle du nom du skill ne compte pas comme invocation.
