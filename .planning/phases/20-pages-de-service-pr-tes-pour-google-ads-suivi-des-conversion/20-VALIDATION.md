---
phase: 20
slug: pages-de-service-pr-tes-pour-google-ads-suivi-des-conversion
status: planned
nyquist_compliant: true
wave_0_complete: true
created: 2026-12-14
---

# Phase 20 — Validation Strategy

> Source: 20-RESEARCH.md § Validation Architecture, adjusted to the owner decisions (Q1-Q5). Rows mapped to plan/task IDs by the planner (2026-12-14).

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | Vitest ^4.1.11 (node environment, `@` alias, `server-only` stub) |
| **Config file** | `vitest.config.ts` (unit, `src/**/*.test.ts`); RLS config not used (no migration in this phase) |
| **Quick run command** | `rtk vitest run src/lib/attribution src/lib/ads src/lib/server/ads src/lib/consent src/app/api/contact src/components/services src/components/analytics src/proxy.test.ts` |
| **Full suite command** | `npm test` ; `rtk tsc --noEmit` ; `rtk lint` ; `rtk next build` |
| **Estimated runtime** | ~60-90 seconds (unit) |

No React component rendering tests in this repo: client components are covered by source-guard tests (read the file as text), pure modules by unit tests.

## Sampling Rate

- **After every task commit:** the task's `<automated>` command
- **After every plan wave:** `npm test` + `rtk tsc --noEmit` + `rtk lint`
- **Before `/gsd:verify-work`:** full unit suite green, `rtk next build` green (20-11), PSI before/after recorded (20-11, 20-12), production end-to-end gclid check (20-12 T3)
- **Max feedback latency:** 90 seconds

## Per-Task Verification Map

| Requirement | Behavior | Test Type | Automated Command | Wave 0 file | Plan / Task |
|-------------|----------|-----------|-------------------|-------------|-------------|
| ADS2-05 | gbraid/wbraid whitelisted, case kept, stripped without consent, cookie size guard order | unit | `vitest run src/lib/attribution` | extend params/cookie tests | 20-01 T1 |
| ADS2-05 | proxy / requestAttribution / PostHog before_send handle gbraid/wbraid; consent reload regex derived from CLICK_ID_KEYS | unit + source guard | `vitest run src/proxy.test.ts src/lib/leads src/lib/consent src/components/consent` | extend | 20-01 T2 |
| ADS2-06 | CSV format (TimeZone line, headers), Paris time winter/summer, value decimals, formula-injection rejection, one id per lead (lead_submitted first, gclid > gbraid > wbraid), 90-day window, test fixtures excluded | unit (TDD) | `vitest run src/lib/ads/googleAds.test.ts` | googleAds.test.ts (created test-first) | 20-02 T1 |
| ADS2-06 | loader reads journal + touches + contacts via RLS client, resolution and classification, errors | unit (mocked client) | `vitest run src/lib/server/ads` | conversionsExport.test.ts (test-first) | 20-02 T2 |
| ADS2-06 | export route admin-only, no-store, text/csv, nav entry (9 items), preview page labels | source guard | `vitest run src/app/admin src/components/admin` | conversionsAdmin.test.ts; update AdminNav/boundaries tests | 20-07 T1, T2 |
| ADS2-01 | serviceLeadSchema (e-mail required, phone optional, page enum, caps) | unit | `vitest run src/lib/contact-schema.test.ts` | contact-schema.test.ts | 20-03 T1 |
| ADS2-01 / ADS2-05 | /api/contact/service: spam, throttle, 400, ingestLead args (telephone, payload.page, cookie attribution), eventId only on ingest ok, 502 on send failure | unit | `vitest run src/app/api/contact` | service/route.test.ts (test-first) | 20-03 T2 |
| ADS2-07 | ads id validation, shouldLoad rules, Consent Mode objects, conversion payloads; loader order default -> script -> update; no GTM/GA4/beforeInteractive; layout mount | unit + source guard | `vitest run src/lib/ads/googleAdsTag.test.ts src/components/analytics` | googleAdsTag.test.ts, googleAdsTag.source.test.ts | 20-04 T1 |
| ADS2-08 | trackServiceLead / trackCallClick (PostHog events, gtag only with consent + label), captureEvent export, CSP domains | source guard | `vitest run src/lib/ads src/components/analytics` | extend googleAdsTag.test.ts | 20-04 T2 |
| ADS2-12 | CONSENT_VERSION 2026-12-v2, banner bodies mention Google ads in FR/EN/TH, price-free | unit | `vitest run src/lib/consent src/components/consent src/app/api/consent` | extend text.test.ts | 20-05 T1 |
| ADS2-12 / ADS2-05 | mentions légales: no « pas de cookies publicitaires », mentions Google Ads, _gcl_, gbraid, wbraid, offline import without PII, no address | source guard | `vitest run src/app/mentions-legales` | legalText.test.ts | 20-05 T2 |
| ADS2-01 / 02 / 08 | form posts to /api/contact/service, tracked once on success, honeypot, aria-live; call bar tel link, tracked, spacer; no data-reveal; copy parity and no price | source guard | `vitest run src/components/services` | serviceLanding.test.ts | 20-06 T1 |
| ADS2-03 / 04 | proof block reads context, 3 reviews, « non vérifiés », no JSON-LD/microdata; CSS fixed bar, safe area, hidden from 900px | source guard | `vitest run src/components/services` | serviceLanding.test.ts | 20-06 T2 |
| ADS2-01 / 02 / 03 / 04 | ServicePageView: lead blocks only for landing slugs, #demande CTAs, hero answer without data-reveal; layout rating provider, JSON-LD unchanged | source guard | `vitest run src/app/services src/components/services src/app/linkAudit.test.ts` | servicePage.test.ts | 20-08 T1 |
| ADS2-04 | no CinemaIntro on /services/*, markIntroDone called, consent untouched | source guard | `vitest run src/app/services src/components/consent` | servicePage.test.ts | 20-08 T2 |
| ADS2-09 | consultant copy distinct from agency copy, price traceability + TVA mention, no invented offer wording, no address, links to agency (« agence SEO à Tours ») and guide | unit | `vitest run src/data/intentPages.test.ts` | intentPages.test.ts (test-first) | 20-09 T1 |
| ADS2-11 | route files, sitemap entry, llms.txt line, admin link destination, URLs resolve, no AggregateRating | unit | `vitest run src/app/sitemap.test.ts src/app/llms.test.ts src/app/linkAudit.test.ts src/lib/attribution src/app/admin` | extend sitemap.test.ts | 20-09 T2 |
| ADS2-10 / 11 | site-vitrine intent wording (H2, FAQ), € set frozen, agency -> consultant link, guide and home anchors | unit | `vitest run src/lib/intentMesh.test.ts src/lib/translations.test.ts src/data` | intentMesh.test.ts | 20-10 T1, T2 |
| All | full suite, types, lint, build, local HTML checks, no migration | gate | `npm test && rtk tsc --noEmit && rtk lint && rtk next build` | — | 20-11 T1 |

## Wave 0 Requirements

- [x] Every new test file is created test-first inside the task that introduces the code under test (googleAds.test.ts, conversionsExport.test.ts, contact-schema.test.ts, service/route.test.ts, googleAdsTag tests, legalText.test.ts, serviceLanding.test.ts, servicePage.test.ts, conversionsAdmin.test.ts, intentPages.test.ts, intentMesh.test.ts)
- [x] Pinned tests updated in the same task as the breaking change: params/posthogConfig click-id lists (20-01), AdminNav eight-entry guards (20-07), BASE_LINK_PATHS users (20-09), consent version users (20-05)
- [x] No migration, so no RLS branch, no preflight

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions | Plan / Task |
|----------|-------------|------------|-------------------|-------------|
| Legal and banner wording acceptable (FR/EN/TH) | ADS2-12 | legal judgement, owner decision Q4 | owner reads printed texts, verbatim approval | 20-12 T1 |
| Mobile UX of form, call bar, proof, no intro | ADS2-01/02/03/04 | visual and device behaviour | owner checks preview on a phone | 20-12 T2 |
| LCP / CLS before and after | ADS2-04 | external measurement (PSI) | 3 mobile PSI runs per page, medians compared | 20-11 T1, 20-12 T3 |
| gclid stored with a production lead, export exclusion of test identity | ADS2-05 / 06 | needs production cookies and database | curl visit + form post with test identity, read-only query, owner checks /admin/conversions | 20-12 T3 |
| Google Ads tag activation | ADS2-07 | no Google Ads account yet (deferred by design) | runbook docs/ads-2026-12/suivi-conversions.md, owner approval + redeploy | after phase |
