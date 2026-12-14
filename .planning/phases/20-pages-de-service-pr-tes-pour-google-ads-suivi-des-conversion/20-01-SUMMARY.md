---
phase: 20-pages-de-service-pr-tes-pour-google-ads-suivi-des-conversion
plan: 01
subsystem: attribution
tags: [google-ads, gbraid, wbraid, consent, cookies]
requires: []
provides:
  - gbraid and wbraid captured as consent-gated click ids
affects: [20-02]
key-files:
  modified:
    - src/lib/attribution/params.ts
    - src/lib/attribution/cookie.ts
    - src/components/consent/ConsentDialog.tsx
    - src/lib/attribution/params.test.ts
    - src/lib/attribution/cookie.test.ts
    - src/proxy.test.ts
    - src/lib/leads/requestAttribution.test.ts
    - src/lib/consent/posthogConfig.test.ts
decisions:
  - "Consent reload regex derived from CLICK_ID_KEYS so future click ids follow automatically"
metrics:
  completed: 2026-12-14
---

# Phase 20 Plan 01: gbraid/wbraid capture Summary

gbraid and wbraid (Google Ads iOS/ATT click ids) are now whitelisted and consent-gated exactly like gclid, case preserved, with no SQL migration.

## What changed
- params.ts: ALLOWED_KEYS (10) and CLICK_ID_KEYS (5) include gbraid, wbraid. Proxy, decodeTouch, stripClickIds, readAttribution and PostHog before_send follow automatically.
- cookie.ts: size guard order is utm_campaign, ttclid, fbclid, wbraid, gbraid, gclid, utm_medium.
- ConsentDialog.tsx: CLICK_ID_RE built from CLICK_ID_KEYS, so Accepter reloads on gbraid/wbraid URLs.
- Tests added or updated for params, cookie, proxy, requestAttribution and posthogConfig.

## Verification
vitest on src/lib/attribution, src/proxy.test.ts, src/lib/leads, src/lib/consent, src/components/consent: 14 files, 183 tests pass. tsc --noEmit clean.

## Deviations from Plan
None. consentContract.test.ts did not pin the regex, so it was left unchanged.

## Commits
- feat(20-01): capture gbraid et wbraid comme click ids
- feat(20-01): rechargement au consentement derive de CLICK_ID_KEYS, tests gbraid/wbraid

## Self-Check: PASSED
