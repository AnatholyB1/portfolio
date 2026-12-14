import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const src = readFileSync(join(__dirname, 'page.tsx'), 'utf8');

describe('mentions legales, section cookies', () => {
  it('no longer claims the absence of advertising cookies', () => {
    expect(src).not.toContain('n&apos;utilise pas de cookies à des fins publicitaires');
    expect(src).not.toContain('Aucune publicité, aucune revente');
  });
  it('describes Google Ads conversion measurement and offline import', () => {
    for (const s of [
      'Google Ads',
      '_gcl_',
      'gbraid',
      'wbraid',
      'après votre acceptation',
      'aucun nom, e-mail ni numéro de téléphone',
    ]) {
      expect(src, s).toContain(s);
    }
  });
  it('contains no street address (domiciliation rule)', () => {
    expect(/\b\d{1,3},? (rue|avenue|boulevard|bd|chemin|allée)\b/i.test(src)).toBe(false);
    expect(src).not.toContain('Entraigues');
  });
});
