import { describe, expect, it } from 'vitest';
import { translations } from './translations';
import { guides } from '@/data/guides';

const FROZEN_AMOUNTS = ['500 €'];
const fr = translations.fr;
const vitrine = fr.services.pages.items.find((i) =>
  i.metaTitle?.startsWith('Création site internet à Tours')
)!;
const seo = fr.services.pages.items.find((i) =>
  i.internalLinks?.some((l) => l.href === '/services/site-vitrine' && l.href !== undefined) &&
  i.metaTitle?.toLowerCase().includes('seo')
);

describe('intent mesh: création site internet Tours (ADS2-10)', () => {
  it('site-vitrine keeps its title and carries the creation wording', () => {
    expect(vitrine).toBeDefined();
    expect(vitrine.metaTitle).toBe('Création site internet à Tours dès 500 €');
    expect(vitrine.sections!.some((s) => /création de site internet/i.test(s.h2))).toBe(true);
    expect(vitrine.faq.some((f) => /création de site web|création site web/i.test(f.q))).toBe(true);
  });

  it('introduces no new price in the site-vitrine copy', () => {
    const text = JSON.stringify(vitrine, (k, v) => (k === 'href' ? undefined : v));
    const amounts = [...new Set(text.match(/\d[\d\s.,]*\s?€/g) ?? [])].map((a) => a.trim()).sort();
    expect(amounts).toEqual(FROZEN_AMOUNTS);
  });

  it('the agency SEO page links to the consultant page', () => {
    expect(seo).toBeDefined();
    const link = seo!.internalLinks!.find((l) => l.href === '/services/consultant-seo-tours');
    expect(link?.label).toMatch(/consultant SEO/i);
    expect(seo!.internalLinks!.some((l) => l.href === '/services/site-vitrine' && l.label === 'Création de site internet à Tours')).toBe(true);
  });

  it('guides link to site-vitrine with the creation anchor', () => {
    const src = JSON.stringify(guides);
    const n = src.match(/création de site internet à Tours[^"]*\]\(\/services\/site-vitrine\)|\[[^\]]*création de site internet à Tours\]\(\/services\/site-vitrine\)|"label":"[^"]*création de site internet à Tours[^"]*","href":"\/services\/site-vitrine"/gi) ?? [];
    expect(n.length).toBeGreaterThanOrEqual(2);
  });

  it('home site-vitrine card link uses the creation anchor (FR)', () => {
    expect(fr.landing.servicesPreview.cards[0].link).toBe('Création de site internet à Tours');
  });

  it('no separate création site internet Tours page exists', async () => {
    const { services } = await import('@/data/services');
    expect(services.some((s) => /creation-site-internet/.test(s.slug))).toBe(false);
  });
});
