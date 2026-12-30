import { readFileSync } from 'node:fs';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const checkMock = vi.fn();
vi.mock('botid/server', () => ({ checkBotId: () => checkMock() }));

const { isBotRequest } = await import('./botid');

beforeEach(() => {
  vi.clearAllMocks();
});

describe('isBotRequest', () => {
  it.each([true, false])('renvoie le verdict isBot=%s', async (isBot) => {
    checkMock.mockResolvedValue({ isBot });
    expect(await isBotRequest()).toBe(isBot);
  });

  it('panne de vérification : laisse passer et journalise', async () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
    checkMock.mockRejectedValue(new Error('down'));
    expect(await isBotRequest()).toBe(false);
    expect(spy).toHaveBeenCalled();
    spy.mockRestore();
  });
});

describe('garde source : routes protégées côté client et serveur alignées', () => {
  const client = readFileSync('src/instrumentation-client.ts', 'utf8');
  it.each(['/api/contact', '/api/contact/service', '/api/simulateur'])('%s', (path) => {
    expect(client).toContain(`{ path: '${path}', method: 'POST' }`);
    expect(readFileSync(`src/app${path}/route.ts`, 'utf8')).toContain('await isBotRequest()');
  });
  it('pas de Deep Analysis (payant)', () => {
    expect(client).not.toContain('deepAnalysis');
  });
});
