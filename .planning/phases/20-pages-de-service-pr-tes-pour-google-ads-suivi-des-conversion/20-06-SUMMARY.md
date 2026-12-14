---
phase: 20-pages-de-service-pr-tes-pour-google-ads-suivi-des-conversion
plan: 06
subsystem: ui
tags: [ads, landing, form, call-bar, google-reviews]
requires: [20-03, 20-04]
provides:
  - ServiceLeadForm, ServiceCallBar, ServiceGoogleProof, GoogleRatingProvider/useGoogleRating, SERVICE_LEAD_COPY
affects: [20-08, 20-09]
key-files:
  created:
    - src/components/services/serviceLeadCopy.ts
    - src/components/services/ServiceLeadForm.tsx
    - src/components/services/ServiceCallBar.tsx
    - src/components/services/GoogleRatingContext.tsx
    - src/components/services/ServiceGoogleProof.tsx
    - src/components/services/serviceLanding.test.ts
  modified:
    - src/app/globals.css
metrics:
  completed: 2026-12-14
---

# Phase 20 Plan 06: Landing blocks Summary

Short lead form (POST /api/contact/service, tracked with eventId), mobile sticky call bar (tel link, tracked click), Google proof block fed by a rating context, with CSS and source-guard tests. No data-reveal, no JSON-LD.

## Contracts for 20-08 / 20-09
- `<ServiceLeadForm page lang />` (root id `demande`), `<ServiceCallBar page lang />` (bar plus spacer), `<ServiceGoogleProof lang />`, `<GoogleRatingProvider value={{rating,count}}>` to wrap them from a server layout; without provider the static fallback is used.
- CSS classes: `.svc-lead` (two-column grid form | proof, stacks under 900px) to wrap form and proof; `.svc-callbar` hidden from 900px.

## Deviations
- Worktree base was not the expected commit; reset to 975c179 as the startup check requires.
- Pre-existing failure, unrelated: `src/lib/pilotageMigration.test.ts` (day-rate regex on a phase 17 migration) fails; no file of this plan touches it. Full suite otherwise 3386/3387 green; `tsc --noEmit` and eslint clean.

## Commits
- feat(20-06): formulaire court et barre Appeler suivis pour les pages Ads
- feat(20-06): bloc de preuve Google, contexte de note et styles landing

## Self-Check: PASSED
