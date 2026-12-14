---
phase: 20-pages-de-service-pr-tes-pour-google-ads-suivi-des-conversion
plan: 08
subsystem: ui
tags: [ads, landing, service-page, lcp, consent]
requires: [20-06]
provides:
  - ServicePageView (shared service page body, optional leadPage), ServicePagesLabels type
affects: [20-09]
key-files:
  created:
    - src/components/services/ServicePageView.tsx
    - src/app/services/servicePage.test.ts
  modified:
    - src/app/services/[slug]/page.tsx
    - src/app/services/[slug]/layout.tsx
    - src/components/ui/ClientProviders.tsx
metrics:
  completed: 2026-12-14
---

# Phase 20 Plan 08: Landing blocks on service pages Summary

Service page body extracted into `ServicePageView`; /services/seo-referencement and /services/site-vitrine now render the lead form and Google proof right after the hero, secondary CTAs point to `#demande`, and the mobile call bar is shown. Rating is read server-side in the layout (`getGoogleRating()`) and passed via `GoogleRatingProvider`. `data-reveal` removed from the hero answer (LCP). No CinemaIntro on `/services/*`.

## Contract for 20-09
`ServicePageView({ copy, labels, lang, featureIcons, caseStudyProjectIndex, backHref?, leadPage? })`; `labels` is `ServicePagesLabels` (exported, `pages` minus `items`). It calls `useReveals()` itself. With `leadPage` set it renders `.svc-lead` (form + proof), `#demande` CTAs and `ServiceCallBar`.

## Decisions
- Lead wrapper is `<section><div className="wrap svc-lead">` (`.svc-lead` is a grid with its own padding, so it sits on the wrap div).
- ClientProviders: `noIntro = pathname.startsWith('/services/')`; `markIntroDone()` in a `useEffect` declared before the private-path early return; `/services` index keeps the intro; ConsentDialog and store untouched.
- JSON-LD builders unchanged; no AggregateRating/Review in layout.

## Deviations
- Worktree base was not the expected commit; reset to 853c669 per the startup check.
- node_modules junction-linked to the main checkout (untracked, not committed).
- Pre-existing artefact: `src/lib/pilotageMigration.test.ts` fails in this worktree (day-rate regex), unrelated and not edited. Full suite: 3403/3404 pass; `tsc --noEmit` and eslint clean on touched files. `next build` was not run.

## Commits
- c1c3182 feat(20-08): corps de page de service partage, formulaire et preuve Google sur les pages Ads
- 3eb96d3 feat(20-08): pas d'intro cinema sur /services/*, consentement inchange

## Self-Check: PASSED
