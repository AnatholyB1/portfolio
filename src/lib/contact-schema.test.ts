import { describe, expect, it } from 'vitest';
import { serviceLeadSchema } from './contact-schema';

const base = {
  name: 'Marie',
  email: 'm@x.fr',
  need: 'Refaire mon site',
  page: 'site-vitrine',
  formRenderedAt: 1,
};

describe('serviceLeadSchema', () => {
  it('accepte un payload minimal sans téléphone', () => {
    const r = serviceLeadSchema.safeParse(base);
    expect(r.success).toBe(true);
    if (r.success) expect(r.data.telephone).toBeUndefined();
  });

  it.each(['06 07 18 41 33', '+33 6 07 18 41 33'])('accepte le téléphone %s', (telephone) => {
    expect(serviceLeadSchema.safeParse({ ...base, telephone }).success).toBe(true);
  });

  it('transforme un téléphone vide en undefined', () => {
    const r = serviceLeadSchema.safeParse({ ...base, telephone: '' });
    expect(r.success).toBe(true);
    if (r.success) expect(r.data.telephone).toBeUndefined();
  });

  it('refuse un téléphone invalide ou trop long', () => {
    expect(serviceLeadSchema.safeParse({ ...base, telephone: 'abc' }).success).toBe(false);
    expect(serviceLeadSchema.safeParse({ ...base, telephone: '0'.repeat(31) }).success).toBe(false);
  });

  it('refuse sans e-mail, page inconnue, besoin trop long, honeypot rempli', () => {
    const { email: _e, ...noEmail } = base;
    expect(serviceLeadSchema.safeParse(noEmail).success).toBe(false);
    expect(serviceLeadSchema.safeParse({ ...base, page: 'branding' }).success).toBe(false);
    expect(serviceLeadSchema.safeParse({ ...base, need: 'a'.repeat(1001) }).success).toBe(false);
    expect(serviceLeadSchema.safeParse({ ...base, website: 'x' }).success).toBe(false);
  });
});
