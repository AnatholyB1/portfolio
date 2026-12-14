import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';

const src = readFileSync('src/components/analytics/GoogleAdsTag.tsx', 'utf8');
const layout = readFileSync('src/app/layout.tsx', 'utf8');

describe('GoogleAdsTag.tsx (garde source)', () => {
  it('contient les éléments requis', () => {
    expect(src).toContain("'use client'");
    expect(src).toContain('NEXT_PUBLIC_GOOGLE_ADS_ID');
    expect(src).toContain('CONSENT_CHANGED_EVENT');
    expect(src).toContain('isPrivatePath');
    expect(src).toContain('googletagmanager.com/gtag/js');
  });
  it('ordre Consent Mode v2 : default < script < update', () => {
    const d = src.indexOf("gtag('consent', 'default'");
    const s = src.indexOf('appendChild');
    const u = src.indexOf("gtag('consent', 'update', { ...CONSENT_GRANTED }");
    expect(d).toBeGreaterThan(-1);
    expect(d).toBeLessThan(s);
    expect(s).toBeLessThan(u);
  });
  it('ni GTM, ni GA4, ni beforeInteractive', () => {
    for (const bad of ['gtm.js', "'G-", 'beforeInteractive', 'next/script']) {
      expect(src).not.toContain(bad);
    }
  });
  it('layout monte <GoogleAdsTag />', () => {
    expect(layout).toContain('<GoogleAdsTag />');
    expect(layout).toMatch(/from ["']@\/components\/analytics\/GoogleAdsTag["']/);
  });
});
