---
phase: 20-pages-de-service-pr-tes-pour-google-ads-suivi-des-conversion
plan: 07
subsystem: admin
tags: [google-ads, csv, admin]
requires: [20-02]
provides:
  - /admin/conversions preview page, admin-only CSV export route, parseRange, nav entry
requirements-completed: [ADS2-06]
completed: 2026-12-14
---

# Phase 20 Plan 07: Admin conversions export Summary

Admin page /admin/conversions (preview table, date range, two download links) and GET /admin/conversions/export (requireAdmin, RLS loader, text/csv, attachment, no-store, UTF-8 BOM), with a ninth « Conversions » nav entry.

## Commits
- 51be557 route, range.ts, nav, tests
- d232206 page, loading, linkAudit allow-list

## Notes
- parseRange: Paris dates, default 90 days, 366-day cap, DST-safe midnight.
- Table shows click id kind + last 6 chars only; em dash literals avoided (repo rule).
- linkAudit.test.ts: two template hrefs added to ALLOWED_TEMPLATES.

## Deviations
- [Rule 3] Worktree base was 889b9e9; reset to 975c179 as instructed. node_modules junction-linked.
- [Rule 3] Added linkAudit allow-list entries and replaced em dashes to keep the suite green.

## Deferred
- src/lib/pilotageMigration.test.ts "has no internal day-rate column" fails on the phase 17 migration (supabase/migrations/20261009000000_sv_pilotage.sql); pre-existing, untouched. Full suite 3389/3390, tsc clean.

## Self-Check: PASSED
