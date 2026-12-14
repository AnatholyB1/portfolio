# Phase 20: Pages de service prêtes pour Google Ads, suivi des conversions et pages SEO par intention - Context

**Gathered:** 2026-12-14
**Status:** Ready for planning
**Source:** Décisions du propriétaire prises en conversation (analyse concurrentielle SEO Tours, plan Google Ads)

<domain>
## Phase Boundary

Préparer le site à recevoir du trafic payant Google Ads (et le trafic organique local) sur les intentions « agence SEO Tours », « consultant SEO Tours », « création site internet Tours », et rattacher chaque contact au clic qui l'a amené pour le renvoyer à Google Ads.

Hors périmètre : création du compte Google Ads, campagne elle-même (préparée à part dans docs/ads-2026-12/), netlinking.

</domain>

<decisions>
## Implementation Decisions

### Pages de destination (/services/seo-referencement, /services/site-vitrine)
- Garder ces pages publiques et indexées comme pages de destination Ads (pas de pages Ads séparées en noindex) : leur contenu sert le score de qualité et le SEO.
- Ajouter un formulaire de contact court DIRECTEMENT sur la page (pas de renvoi vers /#contact ni vers /simulateur comme seul geste). Champs minimaux : nom, téléphone ou email, besoin (court). Le simulateur reste proposé en option.
- Le formulaire réutilise l'ingestion de leads existante (sv_ingest_lead, attribution first/last touch, click ids des phases 11 et 19). Aucune nouvelle table de leads.
- Bouton « Appeler » fixe (sticky) sur mobile, tel:+33607184133, visible sur ces pages de service.
- Afficher la note Google et 2-3 avis près du formulaire, en réutilisant les sources déjà en place (note Places API avec repli statique, avis affichés sur l'accueil). Ne pas créer de données structurées Review pour des avis Google (règle existante : avis Google affichés « non vérifiés, sans données structurées »).
- Audit Lighthouse mobile de ces pages ; corriger ce qui dégrade le LCP/CLS introduit par la phase.
- Le clic sur « Appeler » et l'envoi du formulaire sont des événements de conversion mesurés.

### Suivi des conversions Google Ads
- Vérifier que le gclid (et gbraid/wbraid) est bien stocké avec chaque lead créé par le nouveau formulaire, comme pour le formulaire existant.
- Conversions hors ligne côté serveur en base de mesure : à partir de sv_conversion_events (phase 19, event_id UUIDv5), produire un export au format d'import des conversions hors ligne Google Ads (gclid, nom de conversion, date/heure avec fuseau, valeur, devise) pour « Lead créé » et « Devis signé ». Export téléchargeable depuis l'admin ; pas d'appel à l'API Google Ads dans cette phase (pas de compte encore).
- Balise Google Ads seule (gtag.js), chargée uniquement après consentement au bandeau existant, en différé (pas sur le chemin critique), avec Consent Mode v2. Inactive tant que la variable d'environnement de l'identifiant AW-… n'est pas renseignée (aucun script chargé dans ce cas).
- PAS de Google Tag Manager, PAS de GA4 : PostHog reste l'outil d'analyse.

### Pages SEO par intention
- Créer au minimum une page « consultant SEO Tours » distincte de « agence SEO Tours » (/services/seo-referencement), angle : interlocuteur unique / indépendant, sans cannibaliser la page agence.
- Évaluer si « création site internet Tours » mérite une page distincte de /services/site-vitrine ; décision selon docs/ads-2026-12/mots-cles-pages-seo.md (produit en parallèle). Si le fichier n'est pas encore là au moment du plan, planifier la page consultant et laisser la seconde comme tâche conditionnelle.
- Nouvelles pages : intégrées au sitemap, llms.txt, maillage interne, métadonnées et JSON-LD cohérents avec les pages de service existantes, en FR (et autres langues seulement si le gabarit l'impose).

### Décisions du propriétaire après recherche (2026-12-14, toutes les recommandations acceptées)
- Q1 formulaire : email OBLIGATOIRE, téléphone facultatif (pas de migration de sv_ingest_lead). Le bouton « Appeler » sert les visiteurs qui préfèrent téléphoner.
- Q2 conversions : « Lead créé » et « Devis signé » remontent par import hors ligne (export CSV depuis sv_conversion_events). La balise navigateur ne remonte que « Formulaire envoyé » et « Clic Appeler » comme conversions SECONDAIRES. Pas de double comptage.
- Q3 : pas d'animation CinemaIntro sur /services/* ; logique de consentement inchangée.
- Q4 : mettre à jour mentions légales et textes du bandeau (FR/EN/TH) pour les cookies publicitaires et incrémenter CONSENT_VERSION ; la balise ne s'active en production qu'après relecture humaine des textes (porte explicite, propriétaire).
- Q5 : PAS de page distincte « création site internet Tours » : renforcer /services/site-vitrine pour cette intention (voir docs/ads-2026-12/mots-cles-pages-seo.md). Créer la page « consultant SEO Tours » (FR seulement, route statique, pas une 11e entrée de services).
- Page consultant : aucune offre d'audit ni prix nouveau inventé ; reprendre uniquement des faits et prix déjà publiés sur le site.
- gbraid/wbraid : à ajouter à la capture des click ids (code + tests), lus depuis first_touch/last_touch pour l'export, sans migration.

### Claude's Discretion
- Composant de formulaire (extraction du ContactSection existant ou nouveau composant partagé), mise en page, emplacement exact du formulaire et des avis.
- Format exact de l'export (CSV conforme au modèle Google Ads) et emplacement dans l'admin.
- Nom de la variable d'environnement de l'identifiant AW-… et des libellés de conversion.

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Projet
- `.planning/PROJECT.md` — décisions clés, fixtures de test permanentes (client « Test E2E Sèvalys »)
- `.planning/STATE.md` — décisions accumulées (attribution, click ids, consentement)
- `.planning/ROADMAP.md` — Phase 19 (Ads preparation) et Phase 20

### Code existant
- `src/app/services/[slug]/page.tsx`, `src/app/services/[slug]/layout.tsx` — gabarit des pages de service
- `src/data/services.ts`, `src/lib/translations.ts` — contenu des services
- `src/components/sections/ContactSection.tsx` — formulaire de contact actuel
- `src/lib/attribution/` — UTM, click ids, cookies d'attribution
- `src/components/consent/` — bandeau de consentement
- `docs/convention-utm.md` — convention UTM (phase 19)
- Phases 11, 18, 19 dans `.planning/phases/` — attribution, avis vérifiés, préparation Ads

### Données Ads
- `docs/ads-2026-12/` — campagne et mots-clés (produits en parallèle de cette phase)

</canonical_refs>

<specifics>
## Specific Ideas

- Volumes (DataForSEO, France) : agence web tours ~210-260/mois, agence seo tours ~170-210 (pics février-mars), consultant seo tours ~140, création site internet tours ~90.
- Sur la recherche locale Google Maps, un concurrent (Hweb) diffuse déjà une annonce « Création site internet Tours » : les annonces locales existent sur ce marché.
- Fiche Google : 11 avis 5★, catégorie « Concepteur de sites Web », adresse masquée (zone desservie). L'adresse de domiciliation ne doit jamais apparaître publiquement.

</specifics>

<deferred>
## Deferred Ideas

- Envoi automatique des conversions par l'API Google Ads (quand le compte existera).
- Remarketing, GA4, Tag Manager.
- Outil gratuit / simulateur pour attirer des liens (chantier SEO ultérieur).
- Netlinking.

</deferred>

---

*Phase: 20-pages-de-service-pr-tes-pour-google-ads-suivi-des-conversion*
*Context gathered: 2026-12-14 from owner decisions in conversation*
