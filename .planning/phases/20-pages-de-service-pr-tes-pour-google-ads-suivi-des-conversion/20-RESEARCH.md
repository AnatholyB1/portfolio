# Phase 20: Pages de service prêtes pour Google Ads, suivi des conversions et pages SEO par intention - Research

**Researched:** 2026-12-14
**Domain:** Next.js 16 App Router (React 19, React Compiler) + Supabase; Google Ads offline conversion import (CSV), gtag.js + Consent Mode v2, SEO intent pages
**Confidence:** HIGH on codebase findings, MEDIUM on Google Ads file-import format (official help pages partly truncated; GBRAID/WBRAID column names unverified)

<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions
**Pages de destination (/services/seo-referencement, /services/site-vitrine)**
- Garder ces pages publiques et indexées comme pages de destination Ads (pas de pages Ads séparées en noindex) : leur contenu sert le score de qualité et le SEO.
- Ajouter un formulaire de contact court DIRECTEMENT sur la page (pas de renvoi vers /#contact ni vers /simulateur comme seul geste). Champs minimaux : nom, téléphone ou email, besoin (court). Le simulateur reste proposé en option.
- Le formulaire réutilise l'ingestion de leads existante (sv_ingest_lead, attribution first/last touch, click ids des phases 11 et 19). Aucune nouvelle table de leads.
- Bouton « Appeler » fixe (sticky) sur mobile, tel:+33607184133, visible sur ces pages de service.
- Afficher la note Google et 2-3 avis près du formulaire, en réutilisant les sources déjà en place (note Places API avec repli statique, avis affichés sur l'accueil). Ne pas créer de données structurées Review pour des avis Google (règle existante : avis Google affichés « non vérifiés, sans données structurées »).
- Audit Lighthouse mobile de ces pages ; corriger ce qui dégrade le LCP/CLS introduit par la phase.
- Le clic sur « Appeler » et l'envoi du formulaire sont des événements de conversion mesurés.

**Suivi des conversions Google Ads**
- Vérifier que le gclid (et gbraid/wbraid) est bien stocké avec chaque lead créé par le nouveau formulaire, comme pour le formulaire existant.
- Conversions hors ligne côté serveur en base de mesure : à partir de sv_conversion_events (phase 19, event_id UUIDv5), produire un export au format d'import des conversions hors ligne Google Ads (gclid, nom de conversion, date/heure avec fuseau, valeur, devise) pour « Lead créé » et « Devis signé ». Export téléchargeable depuis l'admin ; pas d'appel à l'API Google Ads dans cette phase (pas de compte encore).
- Balise Google Ads seule (gtag.js), chargée uniquement après consentement au bandeau existant, en différé (pas sur le chemin critique), avec Consent Mode v2. Inactive tant que la variable d'environnement de l'identifiant AW-… n'est pas renseignée (aucun script chargé dans ce cas).
- PAS de Google Tag Manager, PAS de GA4 : PostHog reste l'outil d'analyse.

**Pages SEO par intention**
- Créer au minimum une page « consultant SEO Tours » distincte de « agence SEO Tours » (/services/seo-referencement), angle : interlocuteur unique / indépendant, sans cannibaliser la page agence.
- Évaluer si « création site internet Tours » mérite une page distincte de /services/site-vitrine ; décision selon docs/ads-2026-12/mots-cles-pages-seo.md (produit en parallèle). Si le fichier n'est pas encore là au moment du plan, planifier la page consultant et laisser la seconde comme tâche conditionnelle.
- Nouvelles pages : intégrées au sitemap, llms.txt, maillage interne, métadonnées et JSON-LD cohérents avec les pages de service existantes, en FR (et autres langues seulement si le gabarit l'impose).

### Claude's Discretion
- Composant de formulaire (extraction du ContactSection existant ou nouveau composant partagé), mise en page, emplacement exact du formulaire et des avis.
- Format exact de l'export (CSV conforme au modèle Google Ads) et emplacement dans l'admin.
- Nom de la variable d'environnement de l'identifiant AW-… et des libellés de conversion.

### Deferred Ideas (OUT OF SCOPE)
- Envoi automatique des conversions par l'API Google Ads (quand le compte existera).
- Remarketing, GA4, Tag Manager.
- Outil gratuit / simulateur pour attirer des liens (chantier SEO ultérieur).
- Netlinking.
</user_constraints>

<phase_requirements>
## Phase Requirements

Aucun ID fourni : IDs proposés (préfixe ADS2, à ajouter à REQUIREMENTS.md par le planificateur).

| ID | Description | Research Support |
|----|-------------|------------------|
| ADS2-01 | Formulaire court intégré sur /services/seo-referencement et /services/site-vitrine, ingestion via `ingestLead` (canal `contact`) | Sections "Lead form", Pitfall 1 (email obligatoire dans le RPC) |
| ADS2-02 | Bouton « Appeler » sticky mobile `tel:+33607184133` | Sections "Sticky call bar", "LCP/CLS" |
| ADS2-03 | Note Google + 2-3 avis près du formulaire, sans données structurées | Section "Google rating reuse" (layout serveur + contexte client) |
| ADS2-04 | Audit Lighthouse mobile, aucune régression LCP/CLS | Section "Performance" |
| ADS2-05 | gclid, gbraid, wbraid stockés avec chaque lead (consentement accepté) | Section "Click ids" : gbraid/wbraid absents du code aujourd'hui |
| ADS2-06 | Export CSV conversions hors ligne (Lead créé, Devis signé) téléchargeable depuis l'admin | Section "Offline conversion CSV" |
| ADS2-07 | gtag.js après consentement, différé, Consent Mode v2, inerte sans variable AW-… | Section "Google Ads tag" |
| ADS2-08 | Clic « Appeler » et envoi du formulaire mesurés (gtag + PostHog) | Section "Conversion events" |
| ADS2-09 | Page « consultant SEO Tours » distincte de la page agence | Section "Intent pages" |
| ADS2-10 | (Conditionnel) page « création site internet Tours » selon mots-cles-pages-seo.md | Section "Intent pages" |
| ADS2-11 | Nouvelles pages dans sitemap, llms.txt, maillage, métadonnées, JSON-LD | Section "What adding a page requires" |
</phase_requirements>

## Summary

Le site a déjà presque toute la plomberie : `/api/contact` appelle `ingestLead` (RPC `sv_ingest_lead`) avec l'attribution lue dans les cookies httpOnly `sv_attr_ft` / `sv_attr_lt`, les gclid sont conservés seulement si le consentement est « accepted », et le trigger `sv_private.emit_conversions` écrit `lead_submitted` (rang 1) et `deal_signed` (rang 4, valeur = total du devis actif) dans `sv_conversion_events` avec `click_ids` et `event_id` UUIDv5. Les travaux de la phase 20 sont donc surtout de la couture : un composant formulaire client, une barre d'appel, un bloc d'avis, une balise gtag conditionnelle, un export CSV admin et une ou deux pages de contenu.

Quatre écarts réels entre CONTEXT.md et le code (ils changent le plan) :
1. **gbraid/wbraid ne sont capturés nulle part.** `ALLOWED_KEYS` / `CLICK_ID_KEYS` (`src/lib/attribution/params.ts`) ne contiennent que gclid, fbclid, ttclid ; le trigger SQL `emit_conversions` ne copie que ces trois clés ; `ConsentDialog.tsx` recharge la page pour `gclid|fbclid|ttclid` seulement. Il faut étendre le code (sans migration si l'export lit les touches stockées).
2. **Le RPC `sv_ingest_lead` exige un e-mail** (`p_email_norm` non vide, colonne `email` non nulle). « Téléphone OU e-mail » ne passe pas sans migration en production. Recommandation : e-mail obligatoire, téléphone facultatif, le bouton « Appeler » couvre le parcours téléphone.
3. **Texte légal et bandeau contredisent une balise publicitaire.** `mentions-legales/page.tsx` ligne 138 dit « Ce site n'utilise pas de cookies à des fins publicitaires » et le corps du bandeau (`src/lib/consent/text.ts`) ne mentionne que la mesure d'audience et la provenance. Charger gtag.js Google Ads impose de réviser les deux textes (FR/EN/TH) et de bumper `CONSENT_VERSION` (ce qui redemande le choix à tous les visiteurs).
4. **Le gabarit `/services/[slug]` est un composant client** (`'use client'`, `use(params)`, `useLanguage`, `useReveals`). `GoogleReviews` est un composant serveur asynchrone : il ne peut pas être importé dans la page. Passer par le layout serveur + un contexte client (voir Pattern 3).

**Primary recommendation :** ne pas ajouter un 11e élément à `services` (cela casse `services.test.ts`, « Nos 10 services », le catalogue JSON-LD, le simulateur, la parité FR/EN/TH). Créer un module `intentPages` FR seul, rendu par un dossier statique `src/app/services/consultant-seo-tours/` qui réutilise les blocs `ServiceLongBlocks`. Pour l'export, lire `sv_conversion_events` + les touches du lead via le client RLS de l'admin dans `src/lib/server/ads/`, servi par un route handler GET `/admin/conversions/export` (admin-only, `no-store`), sans migration.

## Architectural Responsibility Map

| Capability | Primary Tier | Secondary Tier | Rationale |
|------------|-------------|----------------|-----------|
| Formulaire court (UI, honeypot, timing) | Browser / Client | API / Backend | État de formulaire côté client, validation faisant foi côté serveur (zod) |
| Ingestion du lead + attribution | API / Backend | Database | `ingestLead` lit les cookies httpOnly et appelle le RPC `security definer` |
| Capture gclid/gbraid/wbraid | Frontend Server (proxy) | Browser (rechargement après « Accepter ») | `src/proxy.ts` pose les cookies d'attribution ; le consentement conditionne les click ids |
| Journal des conversions | Database / Storage | — | Trigger `emit_conversions`, append-only, RLS admin |
| Export CSV hors ligne | API / Backend (route handler admin) | Database | Lecture RLS de l'admin, aucune écriture, aucun service_role |
| Balise gtag.js + Consent Mode | Browser / Client | — | Chargement différé après événement de consentement ; rien côté serveur |
| Note et avis Google | Frontend Server (layout RSC, ISR 24 h) | Browser (affichage via contexte) | `getGoogleRating()` côté serveur avec clé secrète |
| Pages d'intention (contenu, JSON-LD, sitemap) | Frontend Server (SSG) | CDN / Static | Rendu statique, JSON-LD dans le HTML serveur |
| Barre « Appeler » sticky | Browser / Client (CSS) | — | Lien `tel:` pur CSS ; seul le suivi du clic est du JS |

## Standard Stack

Aucune nouvelle dépendance npm n'est nécessaire. [VERIFIED: package.json]

### Core (déjà installé)
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| next | 16.1.6 | App Router, route handlers, ISR | Existant |
| react / react-dom | 19.2.3 | UI (React Compiler activé) | Existant |
| zod | ^4.6.5 | Validation du payload formulaire | `contactSchema` l'utilise déjà |
| uuid | 14.0.2 | `eventIdFor` (UUIDv5) | Déjà utilisé par `src/lib/ads/events.ts` |
| @supabase/supabase-js / ssr | ^2.117.2 / ^0.12.7 | Lecture admin RLS du journal | Existant |
| resend | ^6.28.1 | E-mails de confirmation / alerte | `/api/contact` |
| posthog-js | ^1.396.6 | Événements d'analyse | Seul outil d'analyse (décision) |
| vitest | ^4.1.11 | Tests unitaires + RLS | Existant |

### Supporting
| Library | Purpose | When to Use |
|---------|---------|-------------|
| gtag.js (script Google, pas un paquet npm) | Balise Google Ads | Chargé dynamiquement, jamais installé via npm |

### Alternatives Considered
| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| Contexte client alimenté par le layout | Convertir toute la page `[slug]` en RSC | Refonte plus large (useReveals, useLanguage) : à éviter dans cette phase |
| Route handler GET pour le CSV | Server Action renvoyant du texte | Un téléchargement `Content-Disposition` demande un handler ; action inadaptée |
| Export lisant les touches du lead | Migration SQL pour ajouter gbraid/wbraid à `emit_conversions` | Migration = gate de production (RLS suite, preflight). Inutile si l'export résout les click ids lui-même |

**Installation :** aucune. Pas de paquet externe, donc pas d'audit slopcheck requis.

## Package Legitimacy Audit

Aucun paquet externe n'est installé par cette phase. Aucune ligne à auditer. `gtag.js` est chargé depuis `https://www.googletagmanager.com/gtag/js?id=AW-…` (domaine Google officiel) [CITED: developers.google.com/tag-platform/security/guides/consent].

**Packages removed due to slopcheck [SLOP] verdict:** none
**Packages flagged as suspicious [SUS]:** none

## Architecture Patterns

### System Architecture Diagram

```
Clic annonce Google (?gclid=… | ?gbraid=… | ?wbraid=…)
        |
        v
  src/proxy.ts (attributionBranch)
   - consentement 'accepted' ? -> params avec click ids ; sinon click ids retirés
   - cookies httpOnly sv_attr_ft / sv_attr_lt
        |
        v
  /services/seo-referencement  (ou /services/consultant-seo-tours)
   [layout serveur: JSON-LD + getGoogleRating() -> contexte]
   [page client: hero, formulaire court, avis Google, barre Appeler]
        |                                   |
   envoi formulaire                    clic « Appeler » (tel:)
        v                                   v
  POST /api/contact (variante service)   track('call_click')
   - isSpamSubmission, hitThrottle        - PostHog capture
   - zod, readAttribution(cookies)        - gtag conversion (si consent + AW + label)
   - ingestLead -> RPC sv_ingest_lead
   - Resend (prospect + alerte)
   - renvoie { ok, eventId }  ------------> gtag conversion transaction_id=eventId
        |
        v
  sv_leads + sv_lead_events(lead_created) -> trigger emit_conversions
        -> sv_conversion_events (lead_submitted, rang 1, click_ids, event_id v5)
        ... statut -> signed : deal_signed (rang 4, value_cents, EUR)
        |
        v
  /admin/conversions (aperçu) -> GET /admin/conversions/export
   requireAdmin + client RLS -> CSV (Parameters:TimeZone=Europe/Paris, …)
        |
        v
  Téléversement manuel dans Google Ads (Objectifs > Conversions > Importations)

  Consentement : ConsentDialog -> CONSENT_CHANGED_EVENT -> <GoogleAdsTag/>
   accepted + NEXT_PUBLIC_GOOGLE_ADS_ID -> requestIdleCallback -> injecte gtag.js
   (consent default denied posé avant, update granted ensuite)
```

### Recommended Project Structure
```
src/
├── components/
│   ├── analytics/GoogleAdsTag.tsx          # nouveau, calqué sur PostHogProvider (idle + événement consentement)
│   ├── services/ServiceLeadForm.tsx        # formulaire court (client)
│   ├── services/ServiceCallBar.tsx         # barre sticky mobile (client, CSS + suivi)
│   ├── services/ServiceGoogleProof.tsx     # note + 2-3 avis (client, lit le contexte)
│   └── services/GoogleRatingContext.tsx    # provider client alimenté par le layout
├── data/intentPages.ts                     # pages d'intention FR seul (consultant, éventuel « création site »)
├── lib/
│   ├── ads/googleAds.ts                    # pur : libellés de conversion, validation gclid, builder CSV, formatage date Europe/Paris
│   ├── ads/track.ts                        # client : track('call_click'|'lead_submitted', …) -> PostHog + gtag
│   ├── server/ads/conversionsExport.ts     # lecture admin RLS + assemblage des lignes (zone prix : value_cents)
│   └── contact-schema.ts                   # + serviceLeadSchema
├── app/
│   ├── api/contact/route.ts                # variante « service » (ou route sœur api/contact/service)
│   ├── services/consultant-seo-tours/{layout,page}.tsx
│   └── admin/conversions/{page.tsx,export/route.ts}
```

### Pattern 1 : Formulaire court qui réutilise `/api/contact`
**What :** `contactSchema` impose `name, email, projectType, message, formRenderedAt`. Ajouter `serviceLeadSchema` (name, email, telephone?, need, page, honeypot `website`, `formRenderedAt`) et router vers `ingestLead({channel:'contact', telephone, payload:{projectType:`Service : ${page}`, message:need, page}})`. Le RPC accepte déjà `p_phone`, `payload`, canal `contact` : aucune migration. [VERIFIED: src/lib/leads/ingest.ts, supabase/migrations/20261011000000_sv_ads_conversions.sql]
**Réponse :** renvoyer `{ ok: true, eventId: eventIdFor(leadId,'lead_submitted') }` (fonction pure, sans PII) pour que la conversion navigateur partage l'identifiant du journal. Si l'ingestion échoue, ne pas renvoyer d'`eventId` (le lead n'est pas journalisé).
**Spam / abus :** réutiliser `isSpamSubmission` (honeypot `website`, délai < 2000 ms), `hitThrottle(hashKey('contact-ip', ip), 600, 5)` et `escapeHtml` pour les e-mails. [VERIFIED: src/app/api/contact/route.ts]
**Éviter** `data-reveal` sur le formulaire s'il est au-dessus de la ligne de flottaison (opacity 0 initial retarde le LCP, cf. f0075cd).

### Pattern 2 : Barre d'appel sticky
Lien `<a href="tel:+33607184133">` en `position: fixed; bottom: 0`, `display:none` au-dessus de 900 px (classe CSS dans `globals.css`, section `.svc-*`), `padding-bottom` réservé sur `main` / `Footer` pour ne rien masquer ; hauteur fixe pour zéro CLS ; `onClick` appelle `track('call_click')`. Respecter `env(safe-area-inset-bottom)`. Cible tactile ≥ 44 px (le projet applique déjà `min-h-[44px]`).

### Pattern 3 : Note Google dans une page client
`layout.tsx` (serveur, déjà `async`) appelle `await getGoogleRating()` (fetch avec `revalidate: 86400`, repli statique) et rend `<GoogleRatingProvider value={{rating,count}}>{children}</GoogleRatingProvider>`. Un composant client `ServiceGoogleProof` lit le contexte et affiche la note + 2-3 avis de `googleReviews` (module de données pur, importable côté client). Reprendre le libellé existant « Avis publiés sur Google, non vérifiés par Sèvalys. Relevé du … » et le lien `GOOGLE_PROFILE_URL`. **Aucun** `Review` / `AggregateRating` JSON-LD. [VERIFIED: src/components/sections/GoogleReviews.tsx, src/data/googleReviews.ts]
Attention : `GOOGLE_RATING_COUNT = 5` en repli statique alors que la fiche affiche 11 avis (CONTEXT) ; mettre à jour `src/data/googleReviews.ts` (note, compte, date de relevé, nouveaux avis) ou confirmer que `GOOGLE_PLACES_API_KEY` est définie en production.

### Pattern 4 : balise Google Ads après consentement (modèle PostHogProvider)
`GoogleAdsTag` (client, monté dans `layout.tsx` à côté de `PostHogProvider`) :
- constante `const AW_ID = process.env.NEXT_PUBLIC_GOOGLE_ADS_ID` ; si absente ou ne correspondant pas à `/^AW-\d{6,}$/`, le composant ne rend rien et n'ajoute aucun écouteur.
- n'agit jamais sur `isPrivatePath`.
- si le cookie `sv_consent` vaut `accepted` (via `readConsentFromCookieHeader(document.cookie)` + `consentStatus`) ou à réception de `CONSENT_CHANGED_EVENT` avec `status:'accepted'` : `requestIdleCallback` (timeout 3000, repli `setTimeout 1500`, même helper `whenIdle` que PostHog) puis, dans l'ordre : définir `window.dataLayer` et `gtag`, `gtag('consent','default',{ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',analytics_storage:'denied',wait_for_update:500})`, injecter `<script async src="https://www.googletagmanager.com/gtag/js?id=AW-…">`, `gtag('js',new Date())`, `gtag('config',AW_ID)`, puis `gtag('consent','update',{ad_storage:'granted',ad_user_data:'granted',ad_personalization:'granted'})` (`analytics_storage` reste `denied` : GA4 exclu). L'ordre default -> chargement -> update est exigé par Google. [CITED: developers.google.com/tag-platform/security/guides/consent]
- Refus / pas de choix : aucun script chargé (pas d'envoi de pings « denied »). Conséquence : pas de modélisation des conversions pour les refus (mode « basique »). Cohérent avec la décision « chargée uniquement après consentement ».
- Retrait (accepted -> refused) : `gtag('consent','update', …denied)` et suppression des cookies `_gcl_au`, `_gcl_aw`, `_gac_*` du domaine ; un script déjà chargé ne se décharge pas. [ASSUMED: noms de cookies Google, à contrôler dans l'onglet Application après un vrai clic de test]
- `NEXT_PUBLIC_*` est figé au build : renseigner la variable impose un redéploiement.

### Pattern 5 : Export CSV hors ligne
Voir section dédiée ci-dessous.

### Anti-Patterns to Avoid
- **Ajouter un 11e `Service`** pour la page consultant : casse `services.test.ts` (10 entrées, slugs verrouillés), `Nos 10 services` (`src/app/services/layout.tsx`), la parité FR/EN/TH de `translations.test.ts`, le simulateur (`Wizard.tsx`) et `/services`.
- **`data-reveal` / `opacity:0` au-dessus de la ligne de flottaison** (hero, formulaire) : cause directe du LCP dégradé corrigé en f0075cd. Noter que `.svc-answer` du hero existant porte déjà `data-reveal`.
- **Charger gtag.js dans `<head>` ou `next/script strategy="beforeInteractive"`** : sur le chemin critique et avant consentement.
- **Lire le gclid dans le navigateur (cookie ou URL) pour le formulaire** : l'attribution vient des cookies httpOnly côté serveur uniquement (décision D-06 de la phase 11) ; ne jamais envoyer de click id dans le payload.
- **Écrire `value_cents` hors de `src/lib/server`, `src/app/admin`, `src/components/admin`** : `priceScope.test.ts` l'interdit au code public.
- **Appeler `service_role` pour l'export** : la lecture passe par le client RLS de l'admin (comme `loadLeadConversions`).

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Ingestion de lead | Nouvelle table / insert direct | `ingestLead()` -> `sv_ingest_lead` | Dédoublonnage 9 mois, verrous, source figée, événements, trigger de conversions |
| Anti-spam | Captcha maison | `isSpamSubmission` + `hitThrottle` | Déjà testés (`route.test.ts`) |
| Identifiant d'événement | UUID aléatoire côté navigateur | `eventIdFor(leadId,'lead_submitted')` | Même valeur que `sv_conversion_events.event_id` (vecteur d'or c2906e05-…) |
| Lecture du consentement | Nouveau cookie / parseur | `readConsentFromCookieHeader`, `consentStatus`, `CONSENT_CHANGED_EVENT` | Contrat testé (`consentContract.test.ts`) |
| Chargement différé | Nouveau mécanisme | Pattern `whenIdle` de `PostHogProvider` | Déjà éprouvé pour le LCP/TBT |
| Note Google | Appel Places côté client | `getGoogleRating()` | Clé serveur, cache 24 h, repli |
| Métadonnées / canonical | Balises à la main | `buildPageSeo()` (`src/lib/pageSeo.ts`) | Cohérence canonical / OG |
| JSON-LD | Objets à la main | `buildServiceJsonLd`, `buildFaqJsonLd`, `buildBreadcrumbJsonLd`, `buildJsonLdScript` | Mêmes noeuds que les 10 pages |
| Échappement CSV | Concaténation naïve | Petit module pur avec guillemets RFC 4180 + neutralisation des préfixes `= + - @` | Injection de formules (voir Security) |
| Fuseau horaire | Décalage fixe `+0100` | `Intl.DateTimeFormat('fr-CA'/en-CA, {timeZone:'Europe/Paris'})` + `Parameters:TimeZone=Europe/Paris` | Heure d'été gérée |

**Key insight :** tout ce qui touche à l'attribution, au consentement et au journal existe et est testé. La phase ajoute des consommateurs, pas de nouveaux mécanismes.

## Findings détaillés

### Lead form et ingestion (ADS2-01)
- `ContactSection.tsx` poste vers `/api/contact` : `{name,email,projectType,message,website,formRenderedAt}`. Le composant lit `useLanguage` (textes `t.landing.contact.form`), a un état `idle|sending|sent|error`, et un honeypot positionné hors écran. Il n'envoie ni téléphone ni page source. [VERIFIED: src/components/sections/ContactSection.tsx]
- `/api/contact` : `isSpamSubmission` -> `hitThrottle(5/10 min/IP)` -> `contactSchema.safeParse` -> `readAttribution(cookie)` -> `ingestLead({channel:'contact', telephone:null, …})` -> deux e-mails Resend (échec = 502). L'ingestion est « best effort » : si elle échoue, les e-mails partent quand même. [VERIFIED: src/app/api/contact/route.ts]
- `sv_ingest_lead` : canal limité à `('simulateur','contact')` ; e-mail normalisé obligatoire ; nom ≤ 120, e-mail ≤ 254, payload ≤ 20 000 octets ; `p_phone` / `p_phone_norm` acceptés (`normalisePhone` : FR 10 chiffres -> +33). [VERIFIED: migration 20261011000000]
- **Téléphone seul impossible** sans toucher le RPC et `sv_lead_contacts.email` (migration prod). Décision recommandée : e-mail obligatoire + téléphone facultatif (voir Assumptions A1). Un flux « téléphone seul » est assuré par le bouton Appeler.
- Chaque lead porte `first_touch` / `last_touch` (jsonb, champ `params` avec `gclid`) et la source figée. Le formulaire des pages de service enregistre donc le gclid exactement comme `ContactSection`, pourvu que le cookie d'attribution existe (consentement accepté, pas de cookie d'auth `sb-*`). [VERIFIED: requestAttribution.ts, proxy.ts]
- Conserver `payload.page` (slug) permet d'analyser quelle page de destination convertit ; ce champ est libre dans le jsonb.

### Click ids : état réel (ADS2-05)
| Élément | État | Action |
|---------|------|--------|
| `ALLOWED_KEYS` / `CLICK_ID_KEYS` (`params.ts`) | gclid, fbclid, ttclid seulement | Ajouter `gbraid`, `wbraid` (casse conservée comme les autres click ids) |
| `cookie.ts` `encodeTouch` (liste de suppression pour tenir sous 3800 octets) | Liste explicite `['utm_campaign','ttclid','fbclid','gclid','utm_medium']` | Y ajouter gbraid, wbraid (ordre : après ttclid/fbclid, avant gclid) |
| `ConsentDialog.tsx` `CLICK_ID_RE = /[?&](gclid|fbclid|ttclid)=/` | gbraid/wbraid absents : pas de rechargement après « Accepter » | Étendre la regex (ou la dériver de `CLICK_ID_KEYS`) |
| `posthogConfig.ts` / `PostHogProvider` | Dérivent de `CLICK_ID_KEYS` | Suivent automatiquement ; ajouter un cas de test |
| `sv_private.emit_conversions` (SQL) | Copie gclid/fbclid/ttclid dans `click_ids` | **Ne pas modifier** : l'export résout gbraid/wbraid depuis `sv_leads.first_touch/last_touch` |
| `AttributionCard.tsx` (admin) | Affiche déjà les click ids | Vérifier l'affichage des deux nouvelles clés |
| `mentions-legales/page.tsx` l.157 | Cite « gclid, fbclid, ttclid » | Compléter (gbraid, wbraid) |
| `proxy.test.ts`, `params.test.ts`, `cookie.test.ts`, `touch.test.ts`, `requestAttribution.test.ts`, `posthogConfig.test.ts` | Assertions sur les trois clés | Étendre |

Google précise que GBRAID est sensible à la casse et ne doit pas être converti en majuscules ou minuscules. [CITED: support.google.com/google-ads/answer/17371255] Le parseur actuel conserve déjà la casse des click ids.

Piège de résolution du gclid pour l'export : `emit_conversions` copie les click ids de `last_touch ?? first_touch` **au moment de l'émission**. Pour `deal_signed`, émis des semaines plus tard, `last_touch` peut avoir été remplacé par une visite sans gclid ou avec un autre gclid. Règle d'export recommandée : un seul identifiant par lead, résolu une fois pour tous ses événements, dans l'ordre : `click_ids` de l'événement `lead_submitted` du lead, sinon `last_touch.params`, sinon `first_touch.params` ; priorité gclid > gbraid > wbraid, un seul des trois par ligne (« You can only set one of GBRAID, WBRAID, or GCLID » [CITED: support.google.com/google-ads/answer/17371255 via recherche]).

Les gclid ne sont conservés que si le visiteur a accepté. Un visiteur Ads qui refuse produit un lead sans click id : ce lead n'apparaîtra jamais dans l'export (comportement voulu, à documenter dans l'admin).

### Offline conversion CSV (ADS2-06)
**Source Google :** page « Import conversions from ad clicks into Google Ads using files (legacy) » [CITED: support.google.com/google-ads/answer/7014069] et FAQ [CITED: support.google.com/google-ads/answer/10029210].

Format vérifié :
```
Parameters:TimeZone=Europe/Paris
Google Click ID,Conversion Name,Conversion Time,Conversion Value,Conversion Currency,Order ID
<gclid>,Lead créé,2026-12-14 09:41:02,,,<event_id>
<gclid>,Devis signé,2027-01-20 16:05:11,1200.00,EUR,<event_id>
```
- Ligne 1 : `Parameters:TimeZone=` + identifiant IANA (recommandé, gère l'heure d'été) ou décalage `+0100`. [CITED: 7014069]
- La colonne commençant par « Google Click ID » ne doit pas être supprimée sinon l'import échoue. [CITED: 7014069]
- `Conversion Name` doit correspondre exactement (casse comprise) à l'action de conversion créée dans Google Ads. [CITED: 7014069] -> constantes `GOOGLE_ADS_CONVERSION_NAMES = { lead_submitted: 'Lead créé', deal_signed: 'Devis signé' }` exportées, à recopier à l'identique à la création des actions (étape manuelle documentée).
- `Conversion Time` : `yyyy-MM-dd HH:mm:ss` (avec le fuseau de la ligne 1) ou `yyyy-MM-dd HH:mm:ss+0100` / `… Europe/Paris`. [CITED: 7014069]
- `Conversion Value` / `Conversion Currency` facultatifs, code ISO 4217. `value_cents` -> décimal avec point (`cents/100`, 2 décimales), devise `EUR` (la contrainte SQL garantit EUR). Laisser vide pour `lead_submitted` (aucune valeur dans le journal ; ne rien inventer, règle D-11 de la phase 19).
- `Order ID` facultatif : y mettre `event_id` (UUIDv5, stable). Recommandé par Google « Use a unique order ID to prevent duplicate conversions » [CITED: support.google.com/google-ads/answer/15479791]. Même gclid + nom + heure sont aussi dédoublonnés par Google. [CITED: 10029210]
- Formats acceptés : .csv, .tsv, .xls, .xlsx, Google Sheets. [CITED: support.google.com/google-ads/answer/15202086]

Contraintes de fenêtre : le gclid n'est conservé que **90 jours** par Google ; l'import doit se faire dans les 90 jours du clic. Une conversion antérieure au clic est rejetée ; les conversions du jour même peuvent ne pas être encore enregistrées (réimporter la veille). Téléverser au moins une fois par jour ou à rythme régulier. Il faut créer au préalable une action « Importer depuis des clics » ; attendre 4 à 6 h après sa création. [CITED: 10029210, 7014069] Conséquence : exclure (ou signaler) les lignes dont `occurred_at - first_touch.at` dépasse 90 jours ; `touch.at` (ms epoch) est le seul indicateur de date de clic stocké. Un devis signé 4 mois après le clic ne peut pas être importé : l'afficher dans l'aperçu avec la mention « trop ancien ».

Points non vérifiés (marqués LOW) :
- Noms exacts des colonnes GBRAID / WBRAID du modèle de fichier : les pages d'aide consultées ne les listent pas. Google indique seulement que gbraid/wbraid sont possibles pour l'import hors ligne (« GBRAID is also available on legacy methods »). **Action :** télécharger le modèle réel depuis Google Ads (Objectifs > Conversions > Importations > + > Voir les modèles) lorsque le compte existe, et geler les en-têtes dans une constante testée. D'ici là, générer le fichier principal (gclid, vérifié) et un second fichier « gbraid / wbraid » dont les en-têtes sont `[ASSUMED]`.
- Google annonce qu'à partir du **15 juin 2026**, l'import hors ligne et les conversions améliorées pour prospects migrent vers la Data Manager API et sont bloqués dans la Google Ads API (résultat de recherche, page non confirmée par le fetch). L'import par fichier via l'interface est le chemin retenu ; vérifier à la création du compte qu'il est toujours proposé. [ASSUMED]
- Si les conversions améliorées pour prospects sont activées, un modèle GCLID simple peut produire des erreurs (résultat de recherche). Sans impact tant qu'aucun compte n'existe.

**Qui exporter :** lignes de `sv_conversion_events` avec `event_name in ('lead_submitted','deal_signed')`, un click id résolu, et `occurred_at` dans les 90 jours du clic. Exclure les fixtures permanentes de test (client « Test E2E Sèvalys », adresse `anatholyb+sv-test@gmail.com`, lead de test de la phase 19) : le résumé 19-12 demande explicitement d'exclure les conversions de l'identité de test de tout envoi futur. Filtre recommandé : joindre `sv_lead_contacts.email` (lecture admin) et écarter `+sv-test`, plus une liste d'exclusion explicite d'identifiants de lead dans une constante.

**Où dans l'admin :** nouvelle page `/admin/conversions` (entrée `AdminNav`, `requireAdmin`, `noindex`, `force-dynamic`, même coquille que `/admin/liens`) avec aperçu (tableau : date, événement, source/campagne, type de click id, valeur, état « exportable / trop ancien / sans click id ») et bouton « Télécharger le CSV » vers `GET /admin/conversions/export?from=&to=`. Le handler : `requireAdmin()`, client RLS, `Content-Type: text/csv; charset=utf-8`, `Content-Disposition: attachment; filename="conversions-google-ads-AAAA-MM-JJ.csv"`, `Cache-Control: no-store`, BOM UTF-8 (« Lead créé » contient un accent ; Excel le relit mal sans BOM, Google Ads en UTF-8 ne s'en plaint pas) [ASSUMED]. `src/app/admin` est dans `PRICE_ALLOWED_ZONES`, donc la valeur peut y circuler. Ajouter la route à `privateRoutes` n'est pas nécessaire (`/admin` est déjà privé, `X-Robots-Tag: noindex` posé par `next.config.ts`) mais vérifier `privateUnknownRoutes.test.ts`.

Marquer les événements exportés ? Le journal est append-only (triggers `deny_mutation`) : on ne peut pas y marquer « déjà exporté ». Comme Google déduplique (gclid + nom + heure, et Order ID), le réexport est inoffensif ; ne pas ajouter de table d'état dans cette phase.

### Conversion events (ADS2-08)
- `src/lib/ads/events.ts` : taxonomie fermée ; `lead_submitted` est une conversion du journal serveur. L'appel et le clic n'ont pas de lead : ils ne peuvent pas entrer dans `sv_conversion_events` (FK `lead_id` non nulle, liste de noms fermée par check SQL). Les mesurer côté navigateur seulement : PostHog `capture('call_click', {page})` et `capture('service_lead_submitted', {page})`, plus gtag si consentement.
- gtag : `gtag('event','conversion',{send_to:'AW-XXXX/<label>', transaction_id: eventId})` pour le formulaire (transaction_id = `event_id` du journal), et un événement distinct pour l'appel (`send_to` du libellé « clic sur numéro »). Variables d'environnement proposées : `NEXT_PUBLIC_GOOGLE_ADS_ID` (AW-…), `NEXT_PUBLIC_GOOGLE_ADS_LEAD_LABEL`, `NEXT_PUBLIC_GOOGLE_ADS_CALL_LABEL` (valeurs complètes `AW-…/label` ou libellé seul). Les extraits exacts viennent de l'assistant de création d'action dans Google Ads (page d'aide consultée ne les reproduit pas) : prévoir que le propriétaire les fournisse. [ASSUMED: syntaxe `gtag('event','conversion',…)` connue de l'entraînement, à valider avec l'extrait Google]
- **Risque de double comptage** : si l'action « Lead créé » existe à la fois en balise navigateur et en import hors ligne, Google peut compter deux fois. Recommandation à trancher avec le propriétaire (Open Question 2) : action navigateur « Formulaire envoyé » (secondaire, optimisation précoce) distincte de l'action d'import « Lead créé » (principale) et de « Devis signé » (principale, valeur). Ne pas coder de logique de dédoublonnage côté site.
- Le suivi de l'appel doit tenir compte du fait qu'un clic sur `tel:` n'est pas un appel abouti ; l'appeler « Clic sur Appeler ».

### Consentement et obligations légales (ADS2-07)
- Bandeau : `ConsentDialog` -> `POST /api/consent` -> cookie `sv_consent` (`version~a|r~uuid~timestamp`) -> événement `sv:consent-changed`. Version courante `CONSENT_VERSION = '2026-10-v1'`. [VERIFIED: src/lib/consent/*]
- PostHog aujourd'hui : initialisé même avant consentement mais en mode mémoire (aucun cookie, IP non collectée) ; passe en `localStorage+cookie` après « Accepter » ; chargé en `import()` dynamique via `requestIdleCallback`. `GoogleAdsTag` doit se comporter différemment : **rien du tout** avant « accepted ».
- **Texte à réviser** : `text.ts` (corps du bandeau FR/EN/TH : mesure d'audience + provenance, aucune mention publicitaire) et `mentions-legales/page.tsx` l.138 (« Ce site n'utilise pas de cookies à des fins publicitaires ») et l.147-157. Ajouter une phrase sur la mesure des conversions publicitaires Google (cookies `_gcl_*` posés seulement après acceptation) ; bumper `CONSENT_VERSION` (exige la mise à jour simultanée du texte, cf. commentaire de `constants.ts`) ; mettre à jour `consentContract.test.ts` / `text.test.ts`. Texte juridique : relecture humaine requise (la phase 11 note déjà « text needs legal review »).
- CSP : `next.config.ts` pose `Content-Security-Policy-Report-Only` avec `script-src 'self' 'unsafe-inline' <posthog-assets>` et `connect-src 'self' <posthog>`. Ajouter `https://www.googletagmanager.com` (script-src), `https://www.googletagmanager.com https://*.google.com https://*.googleadservices.com https://*.doubleclick.net https://*.g.doubleclick.net` (connect-src) et `https://*.doubleclick.net https://www.google.com` (img-src déjà `https:`). Mode Report-Only : ne bloque pas, mais évite le bruit de rapports. [ASSUMED: liste exacte de domaines Google, à confirmer avec les rapports en préproduction]
- UX paid : le bandeau est un `<dialog>` modal (`showModal()`) ouvert après l'intro cinéma (`INTRO_FALLBACK_MS` 2500 ms) ; l'intro `CinemaIntro` dure ~1,1 s à la première visite sur toutes les pages publiques. Un visiteur venu d'une annonce voit donc splash puis modale avant de pouvoir remplir le formulaire. Ne pas contourner le consentement, mais envisager (Open Question 3) de sauter l'intro sur `/services/*` pour les arrivées Ads.

### Pages d'intention (ADS2-09, ADS2-10, ADS2-11)
Ce qu'exige l'ajout d'une page (relevé dans le code) :

| Point d'intégration | Fichier | Si 11e `Service` | Si module `intentPages` + dossier statique |
|---------------------|---------|------------------|--------------------------------------------|
| Données | `src/data/services.ts` (tableau, `index`, `featureIcons`) | oui | nouveau `intentPages.ts` |
| Contenu FR/EN/TH | `src/lib/translations.ts` (`items[10]` ×3 langues, type `ServicePageContent`) | obligatoire (parité testée) | FR seul (hors `Translations`) |
| Layout/méta/JSON-LD | `src/app/services/[slug]/layout.tsx` | automatique | copie légère du layout (même builders) |
| Sitemap | `src/app/sitemap.ts` | automatique (`services.map`) | ajouter les entrées |
| llms.txt | `public/llms.txt` (+ `llms.test.ts` exige une ligne par service) | ligne obligatoire | ajouter la ligne manuellement |
| Index services | `src/app/services/page.tsx` (liste plate) + `layout.tsx` (« Nos 10 services ») | s'affiche, compte à corriger | non affiché (voulu) |
| Catalogue JSON-LD global | `src/lib/serviceSchema.ts` | inclus | non inclus (à décider) |
| Simulateur / offres | `Wizard.tsx`, `lib/projects/offers.ts`, `simulateur/questions.ts` | impact possible | aucun |
| Admin liens | `src/app/admin/liens/page.tsx` | automatique | ajouter la destination |
| Audit de liens | `src/app/linkAudit.test.ts` | résout via `[slug]` | un dossier statique est résolu comme route réelle |
| Tests | `services.test.ts` (10 entrées, slugs verrouillés) | à réécrire | inchangé |
| Maillage | `internalLinks`, `crossLink` des pages existantes | à ajouter | à ajouter |

Recommandation : module `intentPages` + route statique `/services/consultant-seo-tours` (un dossier statique prime sur `[slug]` dans l'App Router). Extraire le corps de `ServiceSlugPage` en composant de présentation partagé `ServicePageView` (props : `copy`, `labels`, options formulaire) afin de ne pas dupliquer 200 lignes ; le contenu long réutilise `LongIntro`, `LongSections`, `StepsBlock`, `AreasBlock`, `RelatedGuides`. Le gabarit lit `t.services.pages` (libellés FR/EN/TH) : pour une page FR seule, passer les libellés `translations.fr`.

Contenu page consultant (angle, sans cannibaliser `/services/seo-referencement`, qui vise « agence SEO Tours » et propose 300 €/mois) : titre unique centré « consultant SEO à Tours », interlocuteur unique/indépendant (une personne, pas une structure à intermédiaires), ce qu'on fait en direct, à qui s'adresse, à qui non ; lien croisé vers la page agence pour la comparaison plutôt que duplication du chapitre « ce que contient l'offre » ; `canonical` propre, méta distincte, FAQ distincte (au moins 4 questions non reprises mot pour mot de la page agence). Éviter les doublons de `directAnswer` et de FAQ (risque de cannibalisation et de contenu dupliqué). Prix : voir Pitfall 6 sur la règle « aucun prix » et ses exceptions actuelles.

Mots-clés : `docs/ads-2026-12/` n'existe pas encore (vérifié : répertoire absent). Planifier la page consultant maintenant ; la page « création site internet Tours » est une tâche conditionnelle sur la présence de `docs/ads-2026-12/mots-cles-pages-seo.md`. Critère de décision à écrire dans le plan : créer la page distincte seulement si la requête a une intention différente de `site-vitrine` (volume ~90/mois selon CONTEXT) ; sinon renforcer `site-vitrine` (titre H1, méta, maillage).

### Performance (ADS2-04)
- Le commit f0075cd a retiré `data-reveal` du collage du hero accueil et ajouté `fetchPriority="high"` à `BrowserShot` : la leçon est « tout élément susceptible d'être le LCP est visible dès le premier rendu ». [VERIFIED: git show f0075cd]
- Les pages de service ont aujourd'hui : un H1 et un bloc `.svc-answer` avec `data-reveal` dans le hero (candidat LCP texte masqué jusqu'à l'IntersectionObserver), `useReveals` dans un `useEffect` (hydratation requise), `Navbar` et `Footer` clients, l'intro cinéma sur toutes les pages publiques. Aucune image LCP dans le hero (le texte est l'élément LCP).
- À éviter dans la phase : `data-reveal` sur formulaire/avis/barre d'appel ; image ou carte avis au-dessus du formulaire sans dimensions réservées ; chargement de gtag.js sur le chemin critique ; polices ou scripts supplémentaires ; contenu injecté après hydratation qui pousse la mise en page (CLS) ; barre sticky sans réserve d'espace.
- Mesure : `lighthouse` n'est pas installé (`npx --no-install lighthouse` échoue ; version 13.8.0 sur le registre). Chemin sans installation : API PageSpeed Insights (`curl "https://www.googleapis.com/pagespeedonline/v5/runPaths?…"`, stratégie mobile) sur l'URL de préproduction Vercel (protégée : utiliser le jeton de contournement de déploiement conservé par le propriétaire) ; ou `npx lighthouse` après accord explicite d'installation. Réaliser une mesure **avant** (référence sur `/services/seo-referencement` et `/services/site-vitrine` en production) et **après**, mobile, 3 passages.

## Runtime State Inventory

Phase non rename/migration : section omise.

## Common Pitfalls

### Pitfall 1 : « Téléphone ou e-mail » vs RPC qui exige un e-mail
**What goes wrong :** un lead téléphone seul est refusé (`sv_invalid_reason`) ; `ingestLead` renvoie `{ok:false}` et seuls les e-mails Resend partent, donc le lead n'est ni dans l'admin ni dans le journal de conversions.
**How to avoid :** e-mail obligatoire, téléphone facultatif. Si le propriétaire exige le téléphone seul : migration (RPC + colonnes), RLS suite sur branche, gate de production façon 19-11. À éviter : fabriquer un e-mail factice.
**Warning signs :** `[leads/ingest] rpc failed` dans les logs.

### Pitfall 2 : gbraid/wbraid ignorés
**What goes wrong :** les visiteurs iOS (Safari/ATT) arrivent avec gbraid/wbraid et sans gclid ; le code les jette. Aucun click id n'est stocké pour ces leads.
**How to avoid :** étendre `ALLOWED_KEYS`/`CLICK_ID_KEYS`, la liste de suppression de `cookie.ts`, la regex de `ConsentDialog`, les tests. Test : URL `?gbraid=…` + cookie `accepted` -> `Set-Cookie sv_attr_ft` contient la clé.

### Pitfall 3 : Click ids perdus à la première visite
**What goes wrong :** à l'arrivée sans consentement, le proxy retire le gclid (`allowClickIds:false`). Le rechargement n'est déclenché que si l'URL contient encore le paramètre au moment du clic « Accepter » ; le mécanisme d'enrichissement a une fenêtre de 10 min (`CLICK_ID_ENRICH_WINDOW_MS`).
**How to avoid :** ne pas retirer les paramètres d'URL (`router.replace`) avant le choix ; sur les pages Ads, garder le formulaire utilisable pendant que la modale est ouverte seulement si la modale le permet (ce n'est pas le cas : modale bloquante). Tester : arrivée `?gclid=TEST` -> Accepter -> rechargement -> cookie `sv_attr_ft` avec gclid.

### Pitfall 4 : gclid attaché à `deal_signed` = celui du dernier contact
**What goes wrong :** voir « Click ids : état réel » ; la ligne `Devis signé` est rattachée à un mauvais clic ou à aucun.
**How to avoid :** résolution unique par lead, depuis `lead_submitted` d'abord.

### Pitfall 5 : Injection de formule CSV
**What goes wrong :** le gclid vient d'un paramètre d'URL contrôlé par l'attaquant (longueur ≤ 200, caractères de contrôle retirés mais `=`, `+`, `-`, `@` conservés). Une ligne `=HYPERLINK(…)` s'exécute à l'ouverture dans Excel/Sheets par l'admin.
**How to avoid :** à l'export, valider chaque click id avec `^[A-Za-z0-9_-]{16,200}$` (les gclid réels sont base64url) et écarter silencieusement les autres ; échapper en plus les champs texte (`Conversion Name`, `Order ID` sont des constantes/UUID). Idéalement valider aussi à la capture (`params.ts`) pour les click ids.

### Pitfall 6 : Règle « aucun prix » du site public
**What goes wrong :** `priceScope.ts` : « Le site public n'affiche AUCUN prix » ; `translations.test.ts` a un garde SVC-02 « no-price ». Pourtant les pages de service actuelles affichent des prix (`pricing`, métas « dès 300 € »). La règle a évolué (PricingBlock, test « prices on the home always come with the VAT mention »).
**How to avoid :** avant d'écrire la page consultant, relire les tests actifs (`translations.test.ts`, `priceScope.test.ts`, `page.test.ts`) ; ne mettre un prix que s'il est autorisé et accompagné de la mention TVA art. 293 B ; garder les prix hors du module `intentPages` s'il échappe aux gardes pour ne pas créer un contournement involontaire.

### Pitfall 7 : Modale de consentement + intro devant le formulaire Ads
**What goes wrong :** première visite = splash 1,1 s + modale bloquante ; les premières secondes d'un clic payé sont perdues et le taux de rebond monte.
**How to avoid :** Open Question 3 ; au minimum mesurer. Ne pas rendre le formulaire dépendant du consentement (le formulaire fonctionne sans click id).

### Pitfall 8 : `NEXT_PUBLIC_*` figé au build
**What goes wrong :** variable AW-… ajoutée sur Vercel sans redéploiement : la balise reste inerte.
**How to avoid :** noter « redéployer après ajout de la variable » dans le runbook et dans le SUMMARY.

### Pitfall 9 : Tests qui verrouillent le nombre de services
**What goes wrong :** `services.test.ts` (10, slugs verrouillés), `translations.test.ts` (parité items, « all 10 entries »), `llms.test.ts` (chaque service a une ligne), `linkAudit.test.ts`, `sitemap.test.ts`. Un ajout dans `services` casse plusieurs suites.
**How to avoid :** voir recommandation module `intentPages` ; ajouter des tests miroirs dédiés (`intentPages.test.ts`).

### Pitfall 10 : Page client et métadonnées
**What goes wrong :** `page.tsx` est `'use client'` ; `generateMetadata` et JSON-LD ne peuvent vivre que dans le `layout.tsx` serveur (commentaire en tête de `[slug]/page.tsx`). Une nouvelle route doit reproduire ce découpage.
**How to avoid :** pour `/services/consultant-seo-tours`, `layout.tsx` serveur (méta, JSON-LD, avis via contexte) + `page.tsx` client.

## Code Examples

### Constantes et builder CSV (module pur, testable)
```typescript
// src/lib/ads/googleAds.ts — pur, sans import next/*
export const GOOGLE_ADS_CONVERSION_NAMES = {
  lead_submitted: 'Lead créé',
  deal_signed: 'Devis signé',
} as const;

const CLICK_ID_RE = /^[A-Za-z0-9_-]{16,200}$/; // anti-injection de formule, base64url

export function formatParisTime(d: Date): string {
  // 'sv-SE' donne « 2026-12-14 09:41:02 » ; la ligne Parameters:TimeZone fixe le fuseau.
  return new Intl.DateTimeFormat('sv-SE', {
    timeZone: 'Europe/Paris',
    year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', second: '2-digit',
    hour12: false,
  }).format(d);
}

export function centsToDecimal(cents: number): string {
  return (cents / 100).toFixed(2);
}
// Source du format : https://support.google.com/google-ads/answer/7014069
// Ligne 1 : Parameters:TimeZone=Europe/Paris ; en-têtes : Google Click ID,Conversion Name,
// Conversion Time,Conversion Value,Conversion Currency,Order ID
```

### Route handler d'export (esquisse)
```typescript
// src/app/admin/conversions/export/route.ts
import { requireAdmin } from '@/lib/server/auth/dal';
export const dynamic = 'force-dynamic';
export async function GET(req: Request) {
  const ctx = await requireAdmin();           // revérifie l'admin, aucun service_role
  // rows = await loadExportableConversions(ctx.supabase, { from, to })
  // csv  = buildGoogleAdsCsv(rows)
  return new Response('\uFEFF' + csv, {
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': 'attachment; filename="conversions-google-ads.csv"',
      'Cache-Control': 'no-store',
    },
  });
}
```
(vérifier la forme de retour de `requireAdmin` dans `src/lib/server/auth/dal.ts` avant d'écrire : les actions admin l'appellent avec `const ctx = await requireAdmin()`.) [VERIFIED: src/app/admin/actions.ts]

### Consent Mode v2 puis chargement
```typescript
// Source: https://developers.google.com/tag-platform/security/guides/consent
window.dataLayer = window.dataLayer || [];
function gtag(...args: unknown[]) { (window.dataLayer as unknown[]).push(args); }
gtag('consent', 'default', { ad_storage: 'denied', ad_user_data: 'denied',
  ad_personalization: 'denied', analytics_storage: 'denied', wait_for_update: 500 });
// injecter <script async src="https://www.googletagmanager.com/gtag/js?id=AW-…"> puis :
gtag('js', new Date()); gtag('config', AW_ID);
gtag('consent', 'update', { ad_storage: 'granted', ad_user_data: 'granted', ad_personalization: 'granted' });
```
Note : `gtag` doit pousser l'objet `arguments` (pas un tableau) pour que gtag.js l'interprète ; reprendre l'idiome officiel `function gtag(){dataLayer.push(arguments);}` dans un fichier JS compatible TypeScript (`// eslint-disable`/`any` localisé) plutôt que l'esquisse ci-dessus. [CITED: même page]

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| Consent Mode v1 (`ad_storage`, `analytics_storage`) | v2 : + `ad_user_data`, `ad_personalization` | 2024 (obligatoire EEE) | Les quatre signaux doivent être définis |
| Import hors ligne via Google Ads API | Migration vers la Data Manager API, blocage API annoncé au 15 juin 2026 | 2026 | Le CSV via l'interface reste le chemin simple ; à reconfirmer à l'ouverture du compte |
| Conversions améliorées web et prospects séparées | Réglage unique | 2025-2026 | Sans effet tant que le compte n'existe pas |
| gclid seul | + gbraid / wbraid (iOS, ATT) | 2021+ | À capturer pour ne pas perdre les clics iOS |

**Deprecated/outdated :** la page d'aide d'import par fichier est intitulée « (legacy) » ; ne pas s'en servir comme garantie de pérennité de l'interface.

## Assumptions Log

| # | Claim | Section | Risk if Wrong |
|---|-------|---------|---------------|
| A1 | Le propriétaire accepte « e-mail obligatoire, téléphone facultatif » au lieu de « téléphone ou e-mail » | Pitfall 1 / Lead form | Sinon migration RPC en production (gate de release complet) |
| A2 | En-têtes GBRAID/WBRAID du modèle de fichier Google (non listés par les pages consultées) | Offline CSV | Fichier gbraid/wbraid rejeté ; corriger au vu du modèle téléchargé |
| A3 | L'import par fichier reste disponible dans l'interface après la migration Data Manager de juin 2026 | State of the Art | Prévoir l'API Data Manager (déjà hors périmètre : phase future) |
| A4 | Noms des cookies Google (`_gcl_au`, `_gcl_aw`, `_gac_*`) à supprimer au retrait du consentement | Pattern 4 | Cookies résiduels après retrait |
| A5 | Liste de domaines CSP pour gtag (googletagmanager, doubleclick, googleadservices) | Consentement | Rapports CSP bruyants (Report-Only, non bloquant) |
| A6 | Syntaxe `gtag('event','conversion',{send_to,transaction_id,value,currency})` | Conversion events | Conversion non comptée ; valider avec l'extrait fourni par Google Ads |
| A7 | BOM UTF-8 inoffensif pour l'import Google Ads | Offline CSV | Premier en-tête corrompu : retirer le BOM |
| A8 | Pas de double comptage si « Lead créé » existe en balise ET en import (action distincte, principale/secondaire) | Conversion events | Conversions gonflées, enchères faussées |
| A9 | La page Ads attire des visiteurs qui acceptent le bandeau à un taux suffisant pour que le suivi serve | Pitfall 7 | Peu de gclid stockés ; envisager la mesure sans consentement (hors périmètre, non recommandée) |

## Open Questions (RESOLVED)

1. **Téléphone seul : exigé ou non ?**
   - Known : le RPC exige un e-mail ; le bouton Appeler couvre le téléphone.
   - Unclear : l'intention exacte de « téléphone ou email ».
   - Recommendation : e-mail obligatoire + téléphone facultatif ; décider avant le plan du formulaire (changement de schéma = release gate).
   - **RESOLVED :** e-mail obligatoire, téléphone facultatif, sans migration (CONTEXT Q1, plan 20-03).
2. **Action « Lead créé » : balise navigateur, import, ou les deux ?**
   - Known : CONTEXT demande l'export hors ligne pour « Lead créé » et « Devis signé » ET la mesure du formulaire.
   - Recommendation : balise navigateur = action secondaire « Formulaire envoyé » ; import = « Lead créé » (principale) et « Devis signé » ; trancher à la création du compte.
   - **RESOLVED :** import pour « Lead créé » et « Devis signé », balise pour « Formulaire envoyé » et « Clic Appeler » en secondaires (CONTEXT Q2, plans 20-02, 20-04, 20-07).
3. **Intro cinéma et modale sur les arrivées Ads.**
   - Recommendation : ne pas toucher au consentement ; envisager de sauter `CinemaIntro` quand `pathname` commence par `/services/` ; à valider par une mesure Lighthouse/PSI avant/après.
   - **RESOLVED :** pas de CinemaIntro sur /services/*, consentement inchangé (CONTEXT Q3, plan 20-08 T2).
4. **Textes légaux et version de consentement.**
   - Le bump de `CONSENT_VERSION` redemande le choix à tous : acceptable ? Relecture juridique du texte de `mentions-legales` (déjà signalée en phase 11).
   - **RESOLVED :** oui, textes FR/EN/TH du bandeau, version 2026-12-v2, relecture du propriétaire avant activation (CONTEXT Q4, plans 20-05 et 20-12 T1).
5. **Compteur d'avis Google.**
   - Repli statique à 5 avis alors que la fiche en a 11 : mise à jour de `src/data/googleReviews.ts` et vérification de `GOOGLE_PLACES_API_KEY` / `GOOGLE_PLACE_ID` en production.
   - **RESOLVED :** le repli statique reste à 5 avis, `src/data/googleReviews.ts` volontairement inchangé (le test exige autant de textes que le compteur) ; 20-11 T1 vérifie seulement la présence des variables en production.
6. **Conversion pour les visiteurs sans consentement.** Aucun click id, donc aucune conversion hors ligne : taux de couverture à mesurer après lancement.
   - **RESOLVED :** limite acceptée, documentée sur la page 20-07 et dans le guide 20-11 ; mesure après lancement.

## Environment Availability

| Dependency | Required By | Available | Version | Fallback |
|------------|------------|-----------|---------|----------|
| Node.js | build, tests | ✓ | v26.4.0 | — |
| npm / vitest | tests | ✓ | vitest ^4.1.11 (package.json) | — |
| Supabase CLI | branche RLS, migrations (seulement si migration) | ✓ | `/c/nvm4w/nodejs/supabase` | — |
| Vercel CLI | préproduction / déploiement | ✓ | `/c/nvm4w/nodejs/vercel` | — |
| GitHub CLI | release/branches | ✓ | `/c/Program Files/GitHub CLI/gh` | — |
| Lighthouse | audit mobile | ✗ (non installé ; v13.8.0 sur npm) | — | API PageSpeed Insights via curl, ou `npx lighthouse` après accord |
| Compte Google Ads / identifiant AW-… | balise, import | ✗ (pas de compte, décision) | — | Balise inerte ; export CSV testable sans compte |
| `docs/ads-2026-12/mots-cles-pages-seo.md` | page « création site internet » | ✗ (répertoire absent) | — | Tâche conditionnelle |
| `GOOGLE_PLACES_API_KEY` en production | note Google en direct | non vérifié | — | Repli statique |

**Missing with no fallback :** aucun.
**Missing with fallback :** Lighthouse (PSI), compte Ads (inerte), fichier mots-clés (conditionnel).

## Validation Architecture

### Test Framework
| Property | Value |
|----------|-------|
| Framework | Vitest ^4.1.11 (environnement node, alias `@`, stub `server-only`) |
| Config file | `vitest.config.ts` (unitaires, `src/**/*.test.ts`), `vitest.rls.config.ts` (branche uniquement, jamais la production) |
| Quick run command | `rtk vitest run src/lib/attribution src/lib/ads src/lib/leads src/app/api/contact src/proxy.test.ts` |
| Full suite command | `npm test` ; `npx tsc --noEmit` ; `npm run lint` ; RLS : `npm run test:rls` (seulement si le schéma change) |

Pas de tests de composants React (les tests lisent le source ou testent des modules purs) : suivre ce style (tests de source/contrat pour les composants client, tests unitaires pour les modules purs).

### Phase Requirements -> Test Map
| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|-------------------|-------------|
| ADS2-01 | schéma service valide/invalide, honeypot, throttle, ingest appelé avec `telephone` et `payload.page`, réponse `eventId` | unit | `vitest run src/app/api/contact` | ❌ Wave 0 (étendre `route.test.ts`) |
| ADS2-02 | barre d'appel : `tel:+33607184133`, classe masquée desktop, aucun `data-reveal` | source guard | `vitest run src/components/services` | ❌ Wave 0 |
| ADS2-03 | composant avis : libellé « non vérifiés », aucun `AggregateRating`/`Review` dans le JSON-LD de la page | source guard | `vitest run src/components/services src/lib/serviceJsonLd.test.ts` | ❌ Wave 0 |
| ADS2-05 | gbraid/wbraid parsés, casse conservée, retirés sans consentement, tenus dans le cookie | unit | `vitest run src/lib/attribution src/proxy.test.ts src/lib/leads/requestAttribution.test.ts src/lib/consent/posthogConfig.test.ts` | ✅ à étendre |
| ADS2-06 | builder CSV : en-têtes, ligne `Parameters:TimeZone`, heure Europe/Paris (hiver/été), valeur décimale, rejet des click ids invalides, un seul identifiant par ligne, fenêtre 90 jours | unit | `vitest run src/lib/ads/googleAds.test.ts` | ❌ Wave 0 |
| ADS2-06 | lecture admin : requêtes RLS, exclusion des fixtures de test, résolution du click id | unit (client Supabase simulé) | `vitest run src/lib/server/ads` | ✅ à étendre (`conversions.test.ts`) |
| ADS2-06 | route d'export admin-only, `no-store`, `text/csv` | source guard | `vitest run src/app/admin` | ✅ à étendre (`boundaries.test.ts`) |
| ADS2-07 | aucune balise sans variable AW ; ordre consent default -> script -> update ; pas sur routes privées ; pas de GTM/GA4 | source guard + unit | `vitest run src/components/analytics` | ❌ Wave 0 |
| ADS2-07 | version de consentement et textes synchronisés | unit | `vitest run src/lib/consent src/components/consent` | ✅ à étendre |
| ADS2-08 | événements `call_click` / formulaire : PostHog + gtag seulement si consentement | unit | `vitest run src/lib/ads` | ❌ Wave 0 |
| ADS2-09/10/11 | page intention : sitemap, llms.txt, JSON-LD (Service + FAQ + Breadcrumb), méta unique, liens internes valides, aucune donnée Review | unit | `vitest run src/app/sitemap.test.ts src/app/llms.test.ts src/app/linkAudit.test.ts src/data/intentPages.test.ts` | ✅ étendre / ❌ `intentPages.test.ts` |
| ADS2-04 | LCP/CLS mobile avant/après | manuel (PSI/Lighthouse) | rapport joint au SUMMARY | manuel : mesure externe |

### Sampling Rate
- **Par commit de tâche :** commande rapide ci-dessus.
- **Par vague :** `npm test` + `npx tsc --noEmit` + lint.
- **Avant `/gsd:verify-work` :** suite unitaire verte ; RLS verte sur branche **uniquement si** une migration est créée (non prévue) ; audit Lighthouse mobile joint ; contrôle de bout en bout du gclid (curl : GET `?gclid=TESTGCLID…` avec cookie `sv_consent` accepté puis POST du formulaire, vérifier `sv_leads.first_touch.params.gclid` et `sv_conversion_events.click_ids`, comme en 19-12) ; supprimer ou écarter la ligne de test de l'export.

### Wave 0 Gaps
- [ ] `src/lib/ads/googleAds.test.ts` : couvre ADS2-06
- [ ] `src/data/intentPages.test.ts` : couvre ADS2-09/11
- [ ] `src/components/analytics/googleAdsTag.test.ts` (test de source) : couvre ADS2-07
- [ ] `src/components/services/*.test.ts` (tests de source) : ADS2-02/03
- [ ] Extensions de `route.test.ts` (contact), `params/cookie/touch/proxy` tests : ADS2-01/05

## Release gates et conventions héritées

- Migration : **aucune migration n'est prévue** (choix de conception). Si le propriétaire impose le téléphone seul ou si un événement journalisé supplémentaire est ajouté, appliquer le gabarit 18-15 / 19-11 : branche Supabase, `npm run test:rls`, fichier `*-PREFLIGHT.md` (empreintes sha256 de l'enveloppe et de la migration), approbation verbatim du propriétaire, `supabase db query --linked -f`, `supabase migration repair --status applied`, vérifications en lecture seule, `supabase db advisors`, branche supprimée après. [VERIFIED: 19-11-SUMMARY.md, 18-15-SUMMARY.md]
- Déploiement des changements de code : release sur branche (`release/phase-N`) puis fast-forward de `master` après seconde approbation, contrôles de production (statuts 200, cookies d'attribution décodés, `/admin/*` anonyme -> 307), comme en 19-12. [VERIFIED: 19-12-SUMMARY.md]
- Identité de test permanente à réutiliser, jamais supprimée (client « Test E2E Sèvalys », `contact@sevalys.com`, plus-address `anatholyb+sv-test@gmail.com`) ; les leads de test créés pendant la vérification doivent être exclus de l'export Ads.
- Conventions de style : textes visibles en français, commentaires de code en français, `rtk` en préfixe des commandes locales, `.planning` suivi par GSD.

## Security Domain

### Applicable ASVS Categories

| ASVS Category | Applies | Standard Control |
|---------------|---------|-----------------|
| V2 Authentication | oui (route d'export admin) | `requireAdmin()` revérifié dans le handler, session fraîche (DAL) |
| V3 Session Management | oui (admin) | Cookies Supabase gérés par `updateSession` du proxy (branche privée) |
| V4 Access Control | oui | RLS `sv_conversion_events` admin-only ; lecture par client RLS, jamais service_role |
| V5 Input Validation | oui | zod (`serviceLeadSchema`), regex des click ids, limites de longueur, honeypot, throttle |
| V6 Cryptography | non | aucune nouvelle primitive ; IP hachée via `hashIp` existant |
| V8 Data Protection | oui | pas de PII dans `event_id` ; gclid seulement après consentement ; export sans nom ni e-mail |
| V12 Files | oui | CSV : échappement RFC 4180 + neutralisation des préfixes de formule |

### Known Threat Patterns

| Pattern | STRIDE | Standard Mitigation |
|---------|--------|---------------------|
| Injection de formule CSV via gclid forgé | Tampering | Regex stricte `^[A-Za-z0-9_-]{16,200}$`, rejet sinon |
| Spam / flood du formulaire public | DoS | `isSpamSubmission` + `hitThrottle` (5/10 min/IP) |
| Injection HTML dans les e-mails | Tampering | `escapeHtml` sur tous les champs (déjà en place) |
| Fuite de click ids avant consentement | Information disclosure | Click ids retirés par le proxy sans `accepted` ; PostHog `before_send` ; balise Google non chargée avant « accepted » |
| Accès non autorisé à l'export | Elevation of privilege | `requireAdmin` + `noindex` + `no-store` ; test de source dans `boundaries.test.ts` |
| Valeurs de devis exposées au public | Information disclosure | `value_cents` uniquement dans `src/lib/server`, `src/app/admin` (priceScope) |
| Script tiers chargé sans consentement | Privacy | Chargement conditionnel testé ; CSP Report-Only étendue |
| Formulaire envoyé avec un `eventId` falsifié côté client | Spoofing | `eventId` calculé côté serveur uniquement ; le client ne l'envoie jamais |

## Sources

### Primary (HIGH confidence)
- Code du dépôt (lecture directe) : `src/app/services/[slug]/{page,layout}.tsx`, `src/data/services.ts`, `src/components/sections/{ContactSection,GoogleReviews}.tsx`, `src/app/api/contact/route.ts`, `src/lib/leads/{ingest,requestAttribution}.ts`, `src/lib/attribution/*`, `src/proxy.ts`, `src/lib/consent/*`, `src/components/{consent,analytics}/*`, `src/lib/ads/events.ts`, `src/lib/server/ads/conversions.ts`, `supabase/migrations/20261011000000_sv_ads_conversions.sql`, `next.config.ts`, `public/llms.txt`, tests (`services.test.ts`, `llms.test.ts`, `linkAudit.test.ts`, `priceScope.ts`)
- `.planning/phases/19-ads-preparation/{19-VERIFICATION,19-11-SUMMARY,19-12-SUMMARY,19-VALIDATION}.md`, `.planning/phases/18-verified-reviews/18-15-SUMMARY.md`
- `git show f0075cd` (LCP accueil)
- https://developers.google.com/tag-platform/security/guides/consent — snippet Consent Mode v2, ordre default/chargement/update, `wait_for_update`
- https://support.google.com/google-ads/answer/7014069 — format du fichier d'import (TimeZone, colonnes, formats de date)
- https://support.google.com/google-ads/answer/10029210 — rétention gclid 90 jours, conversion antérieure au clic rejetée, déduplication, fréquence

### Secondary (MEDIUM confidence)
- https://support.google.com/google-ads/answer/17371255 — GBRAID sensible à la casse, un seul identifiant par conversion
- https://support.google.com/google-ads/answer/15479791 — exigences (horodatage, gclid ou gbraid/wbraid), Order ID, « Every » pour les BRAID, partage de ligne depuis le 3 oct. 2025
- https://support.google.com/google-ads/answer/15202086 — formats de fichiers acceptés, modèles

### Tertiary (LOW confidence)
- Résultat de recherche sur la migration Data Manager API au 15 juin 2026 (non confirmé par fetch) ; noms de colonnes GBRAID/WBRAID (non trouvés) ; domaines CSP et noms de cookies Google (connaissance d'entraînement)

## Metadata

**Confidence breakdown:**
- Standard stack : HIGH — aucune dépendance nouvelle, tout relevé dans le code
- Architecture : HIGH — découpage serveur/client et points d'intégration vérifiés dans le source
- Format CSV Google : MEDIUM — format de base vérifié sur l'aide officielle ; colonnes gbraid/wbraid et statut post-juin 2026 non vérifiés
- Pitfalls : HIGH pour ceux issus du code (email obligatoire, gbraid manquant, textes légaux, tests verrouillés) ; MEDIUM pour la CSP et les cookies Google

**Research date:** 2026-12-14
**Valid until:** 2027-01-13 (30 jours ; l'import Google Ads évolue vite : reconfirmer le modèle de fichier à l'ouverture du compte)
