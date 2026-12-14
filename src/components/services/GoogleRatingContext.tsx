'use client';

import { createContext, useContext, type ReactNode } from 'react';
import { GOOGLE_RATING, GOOGLE_RATING_COUNT } from '@/data/googleReviews';

export type GoogleRatingValue = { rating: number; count: number };

const FALLBACK: GoogleRatingValue = { rating: GOOGLE_RATING, count: GOOGLE_RATING_COUNT };

const GoogleRatingContext = createContext<GoogleRatingValue | null>(null);

// La note vient du layout serveur (Places API ou repli statique) : aucune clé côté client.
export function GoogleRatingProvider({ value, children }: { value: GoogleRatingValue; children: ReactNode }) {
  return <GoogleRatingContext.Provider value={value}>{children}</GoogleRatingContext.Provider>;
}

export function useGoogleRating(): GoogleRatingValue {
  return useContext(GoogleRatingContext) ?? FALLBACK;
}
