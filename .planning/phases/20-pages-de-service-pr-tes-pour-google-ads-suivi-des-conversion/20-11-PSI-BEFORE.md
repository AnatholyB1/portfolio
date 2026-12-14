# 20-11 PSI baseline (mobile, production, avant deploy phase 20)

Date : 2026-12-14. Pages : https://sevalys.com/services/seo-referencement et https://sevalys.com/services/site-vitrine.

## Resultat : baseline NON obtenue

Les 6 appels PageSpeed Insights (3 par page, sans cle API) ont tous renvoye HTTP 429 :
`Quota exceeded for quota metric 'Queries' and limit 'Queries per day'`.
Le quota journalier sans cle est epuise. Aucune cle API n'a ete creee (hors perimetre du plan).

| Page | Run | Score | LCP ms | CLS | TBT ms | Date |
|------|-----|-------|--------|-----|--------|------|
| seo-referencement | 1 | 429 | - | - | - | 2026-12-14 |
| seo-referencement | 2 | 429 | - | - | - | 2026-12-14 |
| seo-referencement | 3 | 429 | - | - | - | 2026-12-14 |
| site-vitrine | 1 | 429 | - | - | - | 2026-12-14 |
| site-vitrine | 2 | 429 | - | - | - | 2026-12-14 |
| site-vitrine | 3 | 429 | - | - | - | 2026-12-14 |

Medianes : indisponibles.

## A faire avant le deploy

Relancer les 3 mesures par page avec une cle PSI (variable `key=`) ou apres reinitialisation du quota (minuit heure du Pacifique),
ou via PageSpeed Insights dans le navigateur. Le code de production est encore celui d'avant la phase 20 tant que rien n'est deploye.

## Mesure de repli via pagespeed.web.dev (orchestrateur, 2026-12-14 22:40, avant tout déploiement)

Une mesure mobile par page via l'interface web PageSpeed Insights (Lighthouse 13.7.0, Moto G Power émulé, 4G lente), l'API étant en quota 429. Une seule passe par page : à traiter comme ordre de grandeur, pas comme médiane.

| Page | Perf | FCP | LCP | TBT | CLS | Speed Index |
|------|------|-----|-----|-----|-----|-------------|
| /services/seo-referencement | 98 | 0,9 s | 0,9 s | 10 ms | 0.012 | 4,0 s |
| /services/site-vitrine | 80 | 1,1 s | 5,2 s | 90 ms | 0.005 | 3,4 s |

Remarques : la capture Lighthouse montre la modale de consentement par-dessus la page, et site-vitrine rendue en anglais (langue du navigateur de test). Le LCP de 5,2 s sur site-vitrine est à surveiller dans la mesure « après » (20-12).
