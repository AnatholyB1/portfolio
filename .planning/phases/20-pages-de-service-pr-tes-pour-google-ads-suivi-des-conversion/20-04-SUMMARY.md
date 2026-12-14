---
phase: 20-pages-de-service-pr-tes-pour-google-ads-suivi-des-conversion
plan: 04
subsystem: analytics
tags: [google-ads, gtag, consent-mode-v2, posthog, csp]
requires: []
provides:
  - "GoogleAdsTag loader (inert without AW id, loads after consent + idle)"
  - "trackServiceLead / trackCallClick (consumed by 20-06)"
  - "captureEvent export in PostHogProvider"
affects: [20-06]
key-files:
  created:
    - src/lib/ads/googleAdsTag.ts
    - src/lib/ads/googleAdsTag.test.ts
    - src/lib/ads/track.ts
    - src/components/analytics/GoogleAdsTag.tsx
    - src/components/analytics/googleAdsTag.source.test.ts
  modified:
    - src/components/analytics/PostHogProvider.tsx
    - src/app/layout.tsx
    - next.config.ts
decisions:
  - "Env vars: NEXT_PUBLIC_GOOGLE_ADS_ID, _FORM_LABEL, _CALL_LABEL (literal reads, redeploy needed)"
  - "Form conversion requires an eventId (transaction_id); without it only PostHog fires"
metrics:
  tasks: 2
  completed: 2026-12-14
---

# Phase 20 Plan 04: Balise Google Ads Summary

gtag.js-only Google Ads tag, loaded after cookie acceptance when idle with Consent Mode v2 ordering, inert without a valid AW id, plus PostHog and secondary-conversion tracking helpers.

## Commits
- 9e888f9: helpers, GoogleAdsTag component, layout mount, tests
- 7049315: track.ts, captureEvent, CSP Report-Only Google domains, source guards

## Verification
- `vitest run src/lib/ads src/components/analytics src/lib/consent`: 67 pass
- `tsc --noEmit`: clean; lint: no issue in touched files (pre-existing issues elsewhere, out of scope)
- Not done: build of HTML to grep for googletagmanager (tag is injected only at runtime after consent, so server HTML cannot contain it by construction).

## Deviations from Plan
- Worktree base was reset to the expected commit 6e28956 at start (per the branch check); node_modules junction-linked to the main checkout.
- The track.ts/CSP guard tests were added in Task 2 (not Task 1) so Task 1 stayed green.

## Notes
- Cookie names `_gcl_*` / `_gac_*` still to be confirmed in DevTools after a real test click (RESEARCH A4).
- No GTM, no GA4, remarketing out of scope.

## Self-Check: PASSED
