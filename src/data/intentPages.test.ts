import { describe, expect, it } from 'vitest';
import { INTENT_PAGES, consultantSeoTours } from '@/data/intentPages';
import { services } from '@/data/services';
import { translations } from '@/lib/translations';

const agency = translations.fr.services.pages.items[services.find((s) => s.slug === 'seo-referencement')!.index];
const dump = JSON.stringify(consultantSeoTours);
const agencyDump = JSON.stringify(agency);

describe('intentPages : consultant SEO Tours', () => {
  it('est enregistrée et n\'est pas un service', () => {
    expect(INTENT_PAGES.map((p) => p.slug)).toEqual(['consultant-seo-tours']);
    expect(services.some((s) => s.slug === 'consultant-seo-tours')).toBe(false);
  });

  it('H1 et métadonnées', () => {
    expect(`${consultantSeoTours.h1Lead} ${consultantSeoTours.h1Benefit}`).toContain('Consultant SEO à Tours');
    expect(consultantSeoTours.metaTitle).toMatch(/Consultant SEO/);
    expect(consultantSeoTours.metaTitle).toMatch(/Tours/);
    expect(consultantSeoTours.metaTitle.length).toBeLessThanOrEqual(60);
    expect(consultantSeoTours.metaDescription.length).toBeGreaterThanOrEqual(120);
    expect(consultantSeoTours.metaDescription.length).toBeLessThanOrEqual(160);
  });

  it('distincte de la page agence', () => {
    expect(consultantSeoTours.metaTitle).not.toBe(agency.metaTitle);
    expect(consultantSeoTours.metaDescription).not.toBe(agency.metaDescription);
    expect(consultantSeoTours.directAnswer).not.toBe(agency.directAnswer);
    const agencyQs = new Set(agency.faq.map((f) => f.q.toLowerCase()));
    expect(consultantSeoTours.faq.length).toBeGreaterThanOrEqual(4);
    for (const f of consultantSeoTours.faq) expect(agencyQs.has(f.q.toLowerCase())).toBe(false);
    expect(consultantSeoTours.features.length).toBeLessThanOrEqual(7);
  });

  it('liens vers l\'agence (ancre « agence SEO à Tours ») et le guide', () => {
    const links = [
      ...(consultantSeoTours.internalLinks ?? []),
      ...(consultantSeoTours.sections ?? []).flatMap((s) => (s.link ? [s.link] : [])),
    ];
    expect(links.some((l) => l.href === '/services/seo-referencement' && l.label.includes('agence SEO à Tours'))).toBe(true);
    expect(links.some((l) => l.href === '/guides/seo-local')).toBe(true);
    expect(consultantSeoTours.crossLink === null || consultantSeoTours.crossLink.slug === 'seo-referencement').toBe(true);
  });

  it('aucun prix inventé : montants présents dans la page agence, TVA mentionnée', () => {
    const amounts = dump.match(/\d[\d  .,]*\s?€/g) ?? [];
    for (const a of amounts) {
      const n = a.replace(/\s?€/, '').trim();
      expect(agencyDump).toContain(`${n} €`);
    }
    if (amounts.length > 0) expect(dump).toContain('TVA non applicable, art. 293 B du CGI');
    expect(dump).not.toMatch(/journée|TJM|audit offert/i);
    expect(consultantSeoTours.pricing).toBeUndefined();
  });

  it('aucune adresse (domiciliation)', () => {
    expect(dump).not.toMatch(/\b\d{1,3},? (rue|avenue|boulevard|bd|chemin|allée)\b/i);
    expect(dump).not.toMatch(/Entraigues|Grand Cour/i);
    expect(dump).not.toMatch(/\b37\d{3}\b/);
  });

  it('preuve sociale valide', () => {
    expect(consultantSeoTours.caseQuote).toBeNull();
    expect(consultantSeoTours.signals.length).toBeGreaterThan(0);
  });
});
