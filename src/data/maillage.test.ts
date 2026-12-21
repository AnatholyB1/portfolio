import { describe, expect, it } from 'vitest';
import { EXTRA_LINKS } from '@/data/maillage';
import { services } from '@/data/services';

const all = Object.entries(EXTRA_LINKS).flatMap(([from, ls]) => ls.map((l) => ({ from, ...l })));
const slugs = [...services.map((s) => s.slug), 'consultant-seo-tours'];

describe('maillage interne', () => {
  it('sources et cibles existent, sans auto-lien', () => {
    for (const l of all) {
      expect(slugs).toContain(l.from);
      expect(slugs).toContain(l.href.replace('/services/', ''));
      expect(l.href).not.toBe(`/services/${l.from}`);
    }
  });
  it('aucune ancre repetee', () => {
    const labels = all.map((l) => l.label.toLowerCase());
    expect(new Set(labels).size).toBe(labels.length);
  });
});
