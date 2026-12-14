// Aides pures pour la balise Google Ads (gtag.js seul).
// Pas de Google Tag Manager, pas de GA4 : uniquement un identifiant AW-…, chargé après consentement.
// Aucun accès à window à l'import.

import type { ConsentStatus } from '@/lib/consent/state';
import { isPrivatePath } from '@/lib/privateRoutes';

const ADS_ID_RE = /^AW-\d{6,}$/;

export function isValidAdsId(id: string | undefined | null): id is string {
  return typeof id === 'string' && ADS_ID_RE.test(id);
}

export function shouldLoadAdsTag(args: {
  id: string | undefined;
  status: ConsentStatus;
  pathname: string | null | undefined;
}): boolean {
  return isValidAdsId(args.id) && args.status === 'accepted' && !isPrivatePath(args.pathname);
}

/** Consent Mode v2 : tout refusé tant que le visiteur n'a pas accepté. */
export const CONSENT_DEFAULT = {
  ad_storage: 'denied',
  ad_user_data: 'denied',
  ad_personalization: 'denied',
  analytics_storage: 'denied',
  wait_for_update: 500,
} as const;

/** Après acceptation : analytics_storage reste refusé (pas de GA4). */
export const CONSENT_GRANTED = {
  ad_storage: 'granted',
  ad_user_data: 'granted',
  ad_personalization: 'granted',
} as const;

export const CONSENT_DENIED = {
  ad_storage: 'denied',
  ad_user_data: 'denied',
  ad_personalization: 'denied',
} as const;

export const GCL_COOKIE_PREFIXES = ['_gcl_', '_gac_'] as const;

export type AdsConversionKind = 'form' | 'call';

export interface AdsConversionPayload {
  send_to: string;
  transaction_id?: string;
}

/** Charge utile d'une conversion secondaire, ou null si elle n'est pas mesurable. */
export function adsConversionPayload(
  kind: AdsConversionKind,
  opts: { id: string | undefined; label?: string | undefined; eventId?: string | undefined },
): AdsConversionPayload | null {
  if (!isValidAdsId(opts.id) || !opts.label) return null;
  const send_to = `${opts.id}/${opts.label}`;
  if (kind === 'form') {
    if (!opts.eventId) return null;
    return { send_to, transaction_id: opts.eventId };
  }
  return { send_to };
}
