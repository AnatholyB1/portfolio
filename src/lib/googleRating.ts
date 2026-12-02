import {
  GOOGLE_RATING,
  GOOGLE_RATING_COUNT,
} from '@/data/googleReviews';

// Note et nombre d'avis de la fiche Google, relus automatiquement via Places API (New).
// - Clé : GOOGLE_PLACES_API_KEY (serveur uniquement, jamais NEXT_PUBLIC_), restreinte à « Places API (New) ».
// - GOOGLE_PLACE_ID : identifiant de la fiche ; s'il manque, recherche par texte (une fois par jour, mise en cache).
// - Sans clé, ou en cas d'erreur / de résultat incohérent : repli sur les valeurs statiques de src/data/googleReviews.ts.
// Cache Next : 24 h. Aucune donnée personnelle n'est envoyée à Google.

export type GoogleRating = { rating: number; count: number; live: boolean };

const FALLBACK: GoogleRating = { rating: GOOGLE_RATING, count: GOOGLE_RATING_COUNT, live: false };
const DAY = 86_400;
const SEARCH_QUERY = 'Sevalys 71 Rue de Grand Cour 37550 Saint-Avertin';

type PlaceLike = { rating?: unknown; userRatingCount?: unknown; formattedAddress?: unknown };

function parse(place: PlaceLike | undefined): GoogleRating | null {
  if (!place) return null;
  const rating = place.rating;
  const count = place.userRatingCount;
  if (typeof rating !== 'number' || typeof count !== 'number') return null;
  if (!(rating >= 1 && rating <= 5) || !Number.isInteger(count) || count < 0) return null;
  return { rating, count, live: true };
}

export async function getGoogleRating(
  env: { key?: string; placeId?: string } = {
    key: process.env.GOOGLE_PLACES_API_KEY,
    placeId: process.env.GOOGLE_PLACE_ID,
  },
  fetchImpl: typeof fetch = fetch,
): Promise<GoogleRating> {
  const key = env.key?.trim();
  if (!key) return FALLBACK;
  try {
    const headers = { 'X-Goog-Api-Key': key, 'Content-Type': 'application/json' };
    const next = { revalidate: DAY } as const;
    if (env.placeId) {
      const res = await fetchImpl(`https://places.googleapis.com/v1/places/${encodeURIComponent(env.placeId)}`, {
        headers: { ...headers, 'X-Goog-FieldMask': 'rating,userRatingCount' },
        next,
      });
      if (!res.ok) return FALLBACK;
      return parse((await res.json()) as PlaceLike) ?? FALLBACK;
    }
    const res = await fetchImpl('https://places.googleapis.com/v1/places:searchText', {
      method: 'POST',
      headers: { ...headers, 'X-Goog-FieldMask': 'places.rating,places.userRatingCount,places.formattedAddress' },
      body: JSON.stringify({ textQuery: SEARCH_QUERY, languageCode: 'fr', regionCode: 'FR', maxResultCount: 3 }),
      next,
    });
    if (!res.ok) return FALLBACK;
    const data = (await res.json()) as { places?: PlaceLike[] };
    // Garde-fou : on ne retient qu'un résultat dont l'adresse est bien celle de la fiche (homonymes à Tours).
    const match = data.places?.find(
      (p) => typeof p.formattedAddress === 'string' && /Grand Cour/i.test(p.formattedAddress),
    );
    return parse(match) ?? FALLBACK;
  } catch {
    return FALLBACK;
  }
}
