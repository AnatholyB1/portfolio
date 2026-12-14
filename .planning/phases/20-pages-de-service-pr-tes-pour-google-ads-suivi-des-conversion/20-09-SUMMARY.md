---
phase: 20-pages-de-service-pr-tes-pour-google-ads-suivi-des-conversion
plan: 09
subsystem: ui
tags: [seo, intent-page, sitemap, llms, ads]
requires: [20-08]
provides:
  - consultantSeoTours, INTENT_PAGES, route /services/consultant-seo-tours
affects: [20-10]
key-files:
  created:
    - src/data/intentPages.ts
    - src/data/intentPages.test.ts
    - src/app/services/consultant-seo-tours/layout.tsx
    - src/app/services/consultant-seo-tours/page.tsx
  modified:
    - src/app/sitemap.ts
    - src/app/sitemap.test.ts
    - public/llms.txt
    - src/lib/attribution/utm.ts
    - src/app/admin/liens/page.tsx
metrics:
  completed: 2026-12-14
---

# Phase 20 Plan 09: Page consultant SEO Tours Summary

French-only static page « Consultant SEO à Tours » (angle: one person, one point of contact), rendered by ServicePageView with leadPage consultant-seo-tours (form, Google proof, call bar). Layout exports its own metadata and Service + FAQPage + BreadcrumbList JSON-LD (no Review/AggregateRating). Registered in sitemap (INTENT_PAGES), llms.txt and BASE_LINK_PATHS / admin liens. Not in `services`, not on /services.

Content reuses only published facts; single price mention « dès 300 € par mois (TVA non applicable, art. 293 B du CGI) »; no pricing block, no audit offer, no address. Link to the agency page uses the anchor « Voir notre agence SEO à Tours ». Tests guard distinctness from the agency page, price traceability, forbidden wording and address patterns.

## Deviations
- Worktree base was not the expected commit; reset to 5718774 per startup check. node_modules junction-linked (untracked).
- docs/convention-utm.md not modified (no drift test required it).
- `next build` not run. Full suite 3411/3412; `tsc --noEmit` clean. Only failure: `src/lib/pilotageMigration.test.ts` (day-rate regex), the known worktree artefact, not edited.

## Commits
- 62968e8 feat(20-09): page d'intention consultant SEO Tours (contenu FR et garde-fous)
- b32b5af feat(20-09): route /services/consultant-seo-tours, sitemap, llms.txt et destination de lien admin

## Self-Check: PASSED
