---
phase: 20
plan: 10
requirements: [ADS2-10, ADS2-11]
---
# Phase 20 Plan 10: Intent mesh Summary

/services/site-vitrine now carries the « création site internet Tours » intent (no separate page), and the agency SEO page links to /services/consultant-seo-tours.

## Edits
- FR site-vitrine: h2 « Création de site internet pour artisans à Tours »; FAQ « Création de site web gratuite : est-ce une bonne idée ? » (replaces the free-site question, since FAQ is capped at 8; answer unchanged). metaTitle and prices unchanged.
- SEO internalLinks (FR/EN/TH): site-vitrine link relabelled (FR « Création de site internet à Tours », EN « Website creation in Tours ») and a consultant-seo-tours link added in all three locales (required by the parity test).
- guides.ts: callout anchor « Notre offre de création de site internet à Tours », primary label « Voir l'offre de création de site internet à Tours », text link « la création de site internet à Tours ».
- Home: FR card link text of the site-vitrine card in landing.servicesPreview.cards[0] is « Création de site internet à Tours » (translations only, no component change).
- intentMesh.test.ts: guards for title, h2, FAQ, frozen € set, links, anchors, no separate page.

## Deviations
- FAQ replaced rather than added (cap of 8 in translations.test.ts); the « 2 à 4 semaines » FAQ was skipped.
- EN/TH FAQ and h2 not retranslated (not required by parity).

## Verification
Full vitest: 3417 pass; only src/lib/pilotageMigration.test.ts fails (line-ending artefact in worktree, untouched). tsc clean.

Commit: f69525f
