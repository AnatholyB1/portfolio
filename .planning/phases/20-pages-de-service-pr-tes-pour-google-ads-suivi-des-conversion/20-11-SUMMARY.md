---
phase: 20-pages-de-service-pr-tes-pour-google-ads-suivi-des-conversion
plan: 11
subsystem: release-gate
tags: [gate, psi, runbook, google-ads]
requires: ["20-01..20-10"]
provides: [local release gate evidence, conversion runbook]
key-files:
  created:
    - docs/ads-2026-12/suivi-conversions.md
    - .planning/phases/20-pages-de-service-pr-tes-pour-google-ads-suivi-des-conversion/20-11-PSI-BEFORE.md
metrics:
  completed: 2026-12-14
---

# Phase 20 Plan 11: Release gate, PSI baseline, conversion runbook Summary

Gate local vert (hors une erreur lint preexistante), runbook ecrit, mais baseline PSI NON obtenue (quota API sans cle epuise).

## Gate local (master HEAD 94e882d)

- `npm test` : 282 fichiers, 3418 tests, tous verts.
- `tsc --noEmit` : OK.
- `eslint .` : 1 erreur, 12 warnings. L'erreur (`@next/next/no-html-link-for-pages`, `src/components/admin/ClientsTable.tsx:33`) est PREEXISTANTE : le fichier n'a aucun commit depuis eeaeab0. Non corrigee.
- `next build` : OK. `/services/consultant-seo-tours` statique (o), `/admin/conversions` et `/admin/conversions/export` dynamiques (f), `/services/[slug]` SSG.
- Migrations depuis eeaeab0 : uniquement `20261214000000_sv_consent_v2.sql` (17 lignes, insert ... on conflict do nothing, aucun DDL).
- Controles HTML sur `next start` (port 3457, variable Ads absente), serveur arrete ensuite :
  - seo-referencement, site-vitrine, consultant-seo-tours : HTTP 200, id="demande", tel:+33607184133, « non vérifiés » presents ; 0 googletagmanager, 0 AggregateRating, 0 Review.
  - branding : 200, pas de id="demande".

## Baseline PSI

Echec : 6/6 appels en HTTP 429 (quota journalier sans cle). Voir 20-11-PSI-BEFORE.md. A refaire avant le deploy avec une cle ou apres reset du quota (aucune cle creee).

## Vercel (noms uniquement)

- GOOGLE_PLACES_API_KEY : present en production.
- GOOGLE_PLACE_ID : ABSENT (le repli statique de 5 avis restera donc actif, cf. Open Question 5).
- Aucune variable NEXT_PUBLIC_GOOGLE_ADS_* en production.

## Runbook

`docs/ads-2026-12/suivi-conversions.md` : criteres d'acceptation verifies (4 noms exacts, 3 variables, redeploiement, 90 jours, secondaire, BRAID_HEADERS_ASSUMED ; 0 mention d'adresse).

## Deviations

- Baseline PSI non obtenue (blocage externe, quota). Aucune autre deviation.

## Self-Check: PASSED
