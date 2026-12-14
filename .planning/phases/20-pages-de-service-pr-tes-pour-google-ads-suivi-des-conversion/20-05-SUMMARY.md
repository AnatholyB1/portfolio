---
phase: 20-pages-de-service-pr-tes-pour-google-ads-suivi-des-conversion
plan: 05
subsystem: consent / legal
tags: [consent, cookies, google-ads, mentions-legales]
requires: []
provides:
  - "CONSENT_VERSION 2026-12-v2 (all visitors re-asked)"
  - "Banner copy FR/EN/TH mentioning Google ads measurement"
  - "Mentions legales section 5 describing gtag.js, _gcl_*, gclid/gbraid/wbraid, offline import"
key-files:
  modified:
    - src/lib/consent/constants.ts
    - src/lib/consent/text.ts
    - src/lib/consent/text.test.ts
    - src/app/mentions-legales/page.tsx
  created:
    - src/app/mentions-legales/legalText.test.ts
requirements-completed: [ADS2-12, ADS2-05]
duration: 15min
completed: 2026-12-14
---

# Phase 20 Plan 05: Consent and legal texts for Google Ads Summary

Cookie banner (FR/EN/TH) now announces Google ads measurement, CONSENT_VERSION bumped to 2026-12-v2, and the mentions legales cookie section describes gtag.js, _gcl_* cookies, click ids (gclid, gbraid, wbraid) and the offline conversion import.

## Commits
- 6012c33: banner copy and version bump
- f199434: mentions legales section 5 and guard test

## Deviations from Plan
None. The worktree was reset to base 6e28956 as required at start. One transient failure in consentContract's "no advertising tag" test on the first run (slow filesystem walk) did not reproduce; all 71 tests pass.

## Notes for the 20-12 owner review gate
- The Thai banner wording is mine and needs the owner's review.
- The mentions legales text needs legal review.
- /mentions-legales is FR-only (as the rest of the site); only the consent banner is trilingual.
- src/lib/projects/consent.ts (PRESENTATION_CONSENT version 2026-10-v1) is a separate consent flow and was deliberately left unchanged.
- No address appears in the new text (guarded by a source test).

## Self-Check: PASSED
