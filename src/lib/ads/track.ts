// Mesure des deux actions secondaires : formulaire envoyé et clic Appeler.
// PostHog : toujours (props = page seulement, aucune donnée personnelle).
// Google Ads : conversion secondaire uniquement si consentement accepté et balise chargée.
// « Lead créé » et « Devis signé » passent par l'import hors ligne : pas de double comptage.
// Best effort : aucune erreur ne remonte, aucune navigation n'est bloquée.

import { captureEvent } from '@/components/analytics/PostHogProvider';
import { sendAdsConversion } from '@/components/analytics/GoogleAdsTag';
import { adsConversionPayload } from '@/lib/ads/googleAdsTag';
import { consentStatus, readConsentFromCookieHeader } from '@/lib/consent/state';

function consentAccepted(): boolean {
  return consentStatus(readConsentFromCookieHeader(document.cookie)) === 'accepted';
}

export function trackServiceLead(page: string, eventId?: string): void {
  try {
    captureEvent('service_lead_submitted', { page });
  } catch {
    // best effort
  }
  sendFormConversion(eventId);
}

/** Formulaire de l'accueil et simulateur : même conversion Ads que les pages de service. */
export function trackContactLead(eventId?: string): void {
  try {
    captureEvent('contact_lead_submitted', { page: 'accueil' });
  } catch {
    // best effort
  }
  sendFormConversion(eventId);
}

export function trackSimulatorLead(eventId?: string): void {
  try {
    captureEvent('simulator_lead_submitted', { page: 'simulateur' });
  } catch {
    // best effort
  }
  sendFormConversion(eventId);
}

function sendFormConversion(eventId?: string): void {
  try {
    if (!eventId || !consentAccepted()) return;
    sendAdsConversion(
      adsConversionPayload('form', {
        id: process.env.NEXT_PUBLIC_GOOGLE_ADS_ID,
        label: process.env.NEXT_PUBLIC_GOOGLE_ADS_FORM_LABEL,
        eventId,
      }),
    );
  } catch {
    // best effort
  }
}

export function trackCallClick(page: string): void {
  try {
    captureEvent('call_click', { page });
  } catch {
    // best effort
  }
  try {
    if (!consentAccepted()) return;
    sendAdsConversion(
      adsConversionPayload('call', {
        id: process.env.NEXT_PUBLIC_GOOGLE_ADS_ID,
        label: process.env.NEXT_PUBLIC_GOOGLE_ADS_CALL_LABEL,
      }),
    );
  } catch {
    // best effort
  }
}
