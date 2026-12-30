import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

describe.each([
  ['sections/ContactSection.tsx', 'trackContactLead', 'contact_lead_submitted', 'accueil', 'if (response.ok) {'],
  ['simulateur/Wizard.tsx', 'trackSimulatorLead', 'simulator_lead_submitted', 'simulateur', 'body.ok === true'],
])('%s : suivi du formulaire', (file, fn, event, page, guard) => {
  const source = readFileSync(`src/components/${file}`, 'utf8');
  const track = readFileSync('src/lib/ads/track.ts', 'utf8');
  it('un seul appel, après succès serveur', () => {
    expect(source.match(new RegExp(`${fn}\\(`, 'g'))).toHaveLength(1);
    expect(source.indexOf(guard)).toBeGreaterThan(-1);
    expect(source.indexOf(guard)).toBeLessThan(source.indexOf(`${fn}(`));
  });
  it('évènement PostHog sans donnée personnelle', () => {
    expect(track).toContain(`captureEvent('${event}', { page: '${page}' })`);
  });
});
