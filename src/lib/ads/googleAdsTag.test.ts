import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import {
  isValidAdsId,
  shouldLoadAdsTag,
  CONSENT_DEFAULT,
  CONSENT_GRANTED,
  CONSENT_DENIED,
  adsConversionPayload,
  GCL_COOKIE_PREFIXES,
} from './googleAdsTag';

describe('isValidAdsId', () => {
  it('accepte un identifiant AW valide', () => {
    expect(isValidAdsId('AW-123456789')).toBe(true);
  });
  it.each([undefined, '', 'G-ABC123', 'AW-12', 'GTM-XXXX'])('refuse %s', (v) => {
    expect(isValidAdsId(v as string | undefined)).toBe(false);
  });
});

describe('shouldLoadAdsTag', () => {
  const id = 'AW-123456789';
  it('charge seulement avec id valide, consentement accepté et route publique', () => {
    expect(shouldLoadAdsTag({ id, status: 'accepted', pathname: '/' })).toBe(true);
    expect(shouldLoadAdsTag({ id, status: 'pending', pathname: '/' })).toBe(false);
    expect(shouldLoadAdsTag({ id, status: 'refused', pathname: '/' })).toBe(false);
    expect(shouldLoadAdsTag({ id, status: 'accepted', pathname: '/admin' })).toBe(false);
    expect(shouldLoadAdsTag({ id, status: 'accepted', pathname: '/espace-client' })).toBe(false);
    expect(shouldLoadAdsTag({ id: undefined, status: 'accepted', pathname: '/' })).toBe(false);
  });
});

describe('consent objects', () => {
  it('default tout refusé avec wait_for_update', () => {
    expect(CONSENT_DEFAULT).toEqual({
      ad_storage: 'denied',
      ad_user_data: 'denied',
      ad_personalization: 'denied',
      analytics_storage: 'denied',
      wait_for_update: 500,
    });
  });
  it('granted sans analytics_storage', () => {
    expect(CONSENT_GRANTED).toEqual({
      ad_storage: 'granted',
      ad_user_data: 'granted',
      ad_personalization: 'granted',
    });
    expect('analytics_storage' in CONSENT_GRANTED).toBe(false);
  });
  it('denied', () => {
    expect(CONSENT_DENIED).toEqual({
      ad_storage: 'denied',
      ad_user_data: 'denied',
      ad_personalization: 'denied',
    });
  });
});

describe('adsConversionPayload', () => {
  it('formulaire avec transaction_id', () => {
    expect(adsConversionPayload('form', { id: 'AW-1234567', label: 'abc', eventId: 'e1' })).toEqual({
      send_to: 'AW-1234567/abc',
      transaction_id: 'e1',
    });
  });
  it('formulaire sans eventId : pas de conversion', () => {
    expect(adsConversionPayload('form', { id: 'AW-1234567', label: 'abc' })).toBeNull();
  });
  it('appel sans transaction_id', () => {
    expect(adsConversionPayload('call', { id: 'AW-1234567', label: 'xyz', eventId: 'e1' })).toEqual({
      send_to: 'AW-1234567/xyz',
    });
  });
  it('libellé manquant ou id invalide : null', () => {
    expect(adsConversionPayload('call', { id: 'AW-1234567' })).toBeNull();
    expect(adsConversionPayload('call', { id: 'G-1', label: 'x' })).toBeNull();
  });
});

it('GCL_COOKIE_PREFIXES', () => {
  expect(GCL_COOKIE_PREFIXES).toEqual(['_gcl_', '_gac_']);
});

describe('garde source track.ts et CSP', () => {
  const track = readFileSync('src/lib/ads/track.ts', 'utf8');
  const next = readFileSync('next.config.ts', 'utf8');
  it('track.ts', () => {
    expect(track).toContain("captureEvent('service_lead_submitted', { page })");
    expect(track).toContain("captureEvent('call_click', { page })");
    expect(track).toContain('process.env.NEXT_PUBLIC_GOOGLE_ADS_FORM_LABEL');
    expect(track).toContain('process.env.NEXT_PUBLIC_GOOGLE_ADS_CALL_LABEL');
    expect(track).toContain('process.env.NEXT_PUBLIC_GOOGLE_ADS_ID');
    expect(track).toContain('readConsentFromCookieHeader(document.cookie)');
    expect(track).toContain('adsConversionPayload');
    expect(track.match(/try \{/g)?.length ?? 0).toBeGreaterThanOrEqual(2);
  });
  it('CSP Report-Only', () => {
    expect(next).toContain('https://www.googletagmanager.com');
    expect(next).toContain('https://*.googleadservices.com');
    expect(next).toContain('https://*.doubleclick.net');
    expect(next).toContain('https://*.google.com');
  });
});
