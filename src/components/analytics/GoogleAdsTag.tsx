'use client';

// Balise Google Ads (gtag.js uniquement) : pas de Google Tag Manager, pas de GA4,
// remarketing hors périmètre (reporté). Rien ne se charge avant « Accepter ».
// Inactive (aucun écouteur, aucun script) sans NEXT_PUBLIC_GOOGLE_ADS_ID valide.
// Ordre Consent Mode v2 : consent default (tout refusé) -> script -> js/config -> consent update granted.

import { useEffect } from 'react';
import { isPrivatePath } from '@/lib/privateRoutes';
import { CONSENT_CHANGED_EVENT } from '@/lib/consent/constants';
import { consentStatus, readConsentFromCookieHeader, type ConsentStatus } from '@/lib/consent/state';
import {
  CONSENT_DEFAULT,
  CONSENT_DENIED,
  CONSENT_GRANTED,
  GCL_COOKIE_PREFIXES,
  isValidAdsId,
  shouldLoadAdsTag,
  type AdsConversionPayload,
} from '@/lib/ads/googleAdsTag';

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

// Lecture littérale pour l'inlining au build (un changement exige un redéploiement).
const ADS_ID = process.env.NEXT_PUBLIC_GOOGLE_ADS_ID;

let loaded = false;

function whenIdle(cb: () => void) {
  if (typeof window.requestIdleCallback === 'function') {
    window.requestIdleCallback(() => cb(), { timeout: 3000 });
  } else {
    setTimeout(cb, 1500);
  }
}

function loadAdsTag(id: string) {
  if (loaded) return;
  // Jamais sur une route privée (portail, admin), vérifié au moment du chargement.
  if (isPrivatePath(window.location.pathname)) return;
  loaded = true;

  window.dataLayer = window.dataLayer || [];
  // Idiome officiel : gtag pousse l'objet `arguments` (pas un tableau) dans dataLayer.
  window.gtag = function gtag() {
    // eslint-disable-next-line prefer-rest-params
    window.dataLayer!.push(arguments);
  };
  const gtag = window.gtag;

  gtag('consent', 'default', { ...CONSENT_DEFAULT });

  const script = document.createElement('script');
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(id)}`;
  document.head.appendChild(script);

  gtag('js', new Date());
  gtag('config', id);
  gtag('consent', 'update', { ...CONSENT_GRANTED });
}

function expireGclCookies() {
  const host = window.location.hostname;
  const parts = host.split('.');
  const domains = [host];
  if (parts.length > 2) domains.push(parts.slice(-2).join('.'));
  for (const raw of document.cookie.split(';')) {
    const name = raw.split('=')[0]?.trim();
    if (!name || !GCL_COOKIE_PREFIXES.some((p) => name.startsWith(p))) continue;
    const base = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/`;
    document.cookie = base;
    for (const d of domains) document.cookie = `${base}; domain=${d}`;
    for (const d of domains) document.cookie = `${base}; domain=.${d}`;
  }
}

function onRefused() {
  if (!loaded || typeof window.gtag !== 'function') return;
  window.gtag('consent', 'update', { ...CONSENT_DENIED });
  expireGclCookies();
}

/** Conversion secondaire : sans effet si la balise n'est pas chargée. */
export function sendAdsConversion(payload: AdsConversionPayload | null) {
  if (!payload || !loaded || typeof window.gtag !== 'function') return;
  window.gtag('event', 'conversion', payload);
}

function readStatus(): ConsentStatus {
  return consentStatus(readConsentFromCookieHeader(document.cookie));
}

export default function GoogleAdsTag() {
  useEffect(() => {
    if (!isValidAdsId(ADS_ID)) return;
    const id = ADS_ID;

    const tryLoad = (status: ConsentStatus) => {
      if (shouldLoadAdsTag({ id, status, pathname: window.location.pathname })) {
        whenIdle(() => loadAdsTag(id));
      }
    };
    tryLoad(readStatus());

    const onChange = (e: Event) => {
      const status = (e as CustomEvent<{ status?: ConsentStatus }>).detail?.status;
      if (status === 'accepted') {
        if (loaded && typeof window.gtag === 'function') {
          window.gtag('consent', 'update', { ...CONSENT_GRANTED });
        } else {
          tryLoad('accepted');
        }
      } else if (status === 'refused') {
        onRefused();
      }
    };
    window.addEventListener(CONSENT_CHANGED_EVENT, onChange);
    return () => window.removeEventListener(CONSENT_CHANGED_EVENT, onChange);
  }, []);

  return null;
}
