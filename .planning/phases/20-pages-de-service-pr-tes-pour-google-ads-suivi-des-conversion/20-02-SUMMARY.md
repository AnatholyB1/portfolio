---
phase: 20-pages-de-service-pr-tes-pour-google-ads-suivi-des-conversion
plan: 02
subsystem: ads
tags: [google-ads, offline-conversions, csv, tdd]
requires: []
provides:
  - googleAds.ts pure export module (names, Paris time, click id validation/resolution, CSV)
  - loadConversionExport admin RLS loader
affects: [20-04, 20-07]
tech-stack:
  added: []
  patterns: [pure module + server-only loader, thenable fake Supabase client]
key-files:
  created:
    - src/lib/ads/googleAds.ts
    - src/lib/ads/googleAds.test.ts
    - src/lib/server/ads/conversionsExport.ts
    - src/lib/server/ads/conversionsExport.test.ts
  modified: []
key-decisions:
  - "BRAID_HEADERS_ASSUMED stays unverified (RESEARCH A2): replace with Google's template headers once the account exists"
  - "Order ID = event_id (UUIDv5), Google dedups; nothing marked exported"
requirements-completed: [ADS2-06, ADS2-05]
duration: 15min
completed: 2026-12-14
---

# Phase 20 Plan 02: Google Ads offline conversion export Summary

Pure, injection-safe Google Ads offline-import CSV builder plus an admin-RLS loader that resolves one click id per lead (lead_submitted, then last touch, then first touch; gclid > gbraid > wbraid) from the conversion journal, with no migration.

## Commits
- ccd059c test(20-02): failing tests for export module (RED)
- 80c5693 feat(20-02): export module (GREEN)
- test(20-02) loader tests (RED), then feat(20-02) loader (GREEN); see git log

## Verification
`vitest run src/lib/ads src/lib/server/ads src/lib/priceScope.test.ts`: 70 tests green. `tsc --noEmit` clean. No `value_cents` token in googleAds.ts; no service_role in the loader.

## Deviations from Plan
- Worktree base was reset to the requested commit 6e28956 at start (merge-base check). node_modules junction-linked to the main checkout (not committed).
- Loader comment reworded so the grep gate for `service_role` returns 0.

## Known Stubs
- TEST_LEAD_IDS is intentionally empty (test identity excluded by e-mail).
- BRAID_HEADERS_ASSUMED column names unverified (documented in code).

## Self-Check: PASSED
