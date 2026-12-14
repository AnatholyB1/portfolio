---
phase: 20-pages-de-service-pr-tes-pour-google-ads-suivi-des-conversion
plan: 03
subsystem: api
tags: [zod, leads, google-ads, resend]
requires: []
provides:
  - serviceLeadSchema, SERVICE_LEAD_PAGES, ServiceLeadPage
  - POST /api/contact/service returning { ok, eventId? }
affects: [20-06]
key-files:
  created:
    - src/app/api/contact/service/route.ts
    - src/app/api/contact/service/route.test.ts
    - src/lib/contact-schema.test.ts
  modified:
    - src/lib/contact-schema.ts
decisions:
  - E-mail stays mandatory, phone optional (owner decision Q1, no migration)
  - Throttle key 'contact-ip' shared with /api/contact
metrics:
  completed: 2026-12-14
---

# Phase 20 Plan 03: Service lead API Summary

Short service-page form endpoint: serviceLeadSchema plus POST /api/contact/service, which reuses spam checks, shared throttle, cookie-only attribution, ingestLead (channel 'contact', phone stored, payload `Service : <page>`) and the two Resend e-mails, and returns `eventIdFor(leadId, 'lead_submitted')` computed server-side.

## Tasks
1. serviceLeadSchema + tests - commit 529f417
2. Route + tests - a466dcf

## Verification
`vitest run src/lib/contact-schema.test.ts src/app/api/contact`: 30 pass; `tsc --noEmit` clean. /api/contact/route.ts untouched.

## Deviations from Plan
- The worktree base was reset to 6e28956 as instructed by the startup check, and node_modules was junction-linked to the main checkout (not tracked).

## Known Stubs
None.

## Self-Check: PASSED
