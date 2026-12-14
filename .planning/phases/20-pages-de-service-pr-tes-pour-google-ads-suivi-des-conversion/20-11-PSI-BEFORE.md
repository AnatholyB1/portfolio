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
