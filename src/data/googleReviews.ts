// Avis publiés sur la fiche Google de Sèvalys (Tours), recopiés tels qu'écrits.
// Source : Google, relevé le 2026-12-01. Ces avis ne sont PAS vérifiés par Sèvalys : ils sont affichés
// à part des « avis vérifiés » du site (/avis). Pas de balisage Review/AggregateRating (Google refuse les avis
// auto-publiés sur sa propre entreprise comme données structurées).
// Mise à jour : ajouter les nouveaux avis en tête, mettre à jour RATING_COUNT et CONSULTED_AT.

export type GoogleReview = {
  id: string;
  author: string;
  rating: 1 | 2 | 3 | 4 | 5;
  text: string;
  /** Mois de la visite indiqué sur Google, ex. « décembre 2026 ». */
  visited: string;
};

export const GOOGLE_PROFILE_URL = 'https://www.google.com/search?q=Sevalys+Tours+avis';
export const GOOGLE_RATING = 5.0;
/** Total affiché par Google (relevé le 2026-12-15), pas le nombre d'avis recopiés ci-dessous. Repli si l'API ne répond pas. */
export const GOOGLE_RATING_COUNT = 11;
export const GOOGLE_CONSULTED_AT = '2026-12-01';

export const googleReviews: GoogleReview[] = [
  {
    id: 'g1',
    author: 'Berenice Pierre',
    rating: 5,
    text: 'Merci pour l’accompagnement dans la création de site web et du référencement SEO cela nous a permis d’avoir bien plus de trafic et de clients !',
    visited: 'décembre 2026',
  },
  {
    id: 'g2',
    author: 'Alexandre',
    rating: 5,
    text: 'Super site web et un suivi mensuel de qualité, SEO et création de site web comme on cherchait',
    visited: 'novembre 2026',
  },
  {
    id: 'g3',
    author: 'Néo Gibertini',
    rating: 5,
    text: 'Travail de qualité de la part d’Anatholy, un site avec du trafic et du référencement optimisé tous les mois',
    visited: 'novembre 2026',
  },
  {
    id: 'g4',
    author: 'Paklow jariya',
    rating: 5,
    text: 'Super experience avec Anatholy, nous avons maintenant un site référencé dans les premiers et un flux constant de réservation très bien organisé ! Un service de création de site et seo au top',
    visited: 'novembre 2026',
  },
  {
    id: 'g5',
    author: 'Polunga',
    rating: 5,
    text: 'Super accompagnement de la part d’Anatholy, le suivi référencement SEO nous a permis d’avoir bien plus de visibilité pour notre activité et un superbe site',
    visited: 'novembre 2026',
  },
];

/** Un avis Google mis en avant sur des pages sans étude de cas, recopié tel qu'écrit. */
export const PAGE_REVIEWS: Record<string, { author: string; text: string }> = {
  'projet-sur-mesure': {
    author: 'Alexandre Puicercus',
    text: "Anatholy m'a accompagné dans mon projet, après avoir eu deux prestataires sans succès, il a enfin résolu et répondu à ma demande, je le recommande fortement",
  },
  'agent-vocal-ia': {
    author: 'Tib’s',
    text: 'Super accompagnement de la part d’Anatholy ! Je recommande vivement',
  },
};
