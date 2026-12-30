import { beforeEach, describe, expect, it, vi } from 'vitest';

const ingestMock = vi.fn();
vi.mock('@/lib/leads/ingest', () => ({
  ingestLead: (...args: unknown[]) => ingestMock(...args),
}));

vi.mock('@/lib/leads/ipHash', () => ({
  getClientIp: (h: Headers) => h.get('x-forwarded-for')?.split(',')[0]?.trim() || null,
  hashIp: (ip: string | null) => (ip ? `hash(${ip})` : null),
}));

const ATTRIBUTION = {
  source: { source: 'google', medium: 'cpc' },
  clickIds: { gclid: 'G123' },
};
const readAttributionMock = vi.fn();
vi.mock('@/lib/leads/requestAttribution', () => ({
  readAttribution: (...args: unknown[]) => readAttributionMock(...args),
}));

const hitThrottleMock = vi.fn();
vi.mock('@/lib/throttle', async () => {
  const actual = await vi.importActual<typeof import('@/lib/throttle')>('@/lib/throttle');
  return {
    hashKey: actual.hashKey,
    hitThrottle: (...args: unknown[]) => hitThrottleMock(...args),
  };
});

const sendMock = vi.fn<
  (payload: { to: string; subject: string; html: string }) => Promise<{
    data: { id: string } | null;
    error: { message: string } | null;
  }>
>();
vi.mock('resend', () => ({
  Resend: class {
    emails = { send: sendMock };
  },
}));

const isBotMock = vi.fn();
vi.mock('@/lib/botid', () => ({
  isBotRequest: () => isBotMock(),
}));

const { POST } = await import('./route');
const { eventIdFor } = await import('@/lib/ads/events');

function validPayload(overrides: Record<string, unknown> = {}) {
  return {
    name: 'Jean <b>Dupont</b>',
    email: 'jean.dupont@example.com',
    telephone: '06 07 18 41 33',
    need: 'Refaire mon site',
    page: 'site-vitrine',
    website: '',
    formRenderedAt: Date.now() - 10_000,
    ...overrides,
  };
}

function postRequest(body: unknown, headers: Record<string, string> = {}) {
  return new Request('http://localhost/api/contact/service', {
    method: 'POST',
    body: typeof body === 'string' ? body : JSON.stringify(body),
    headers,
  });
}

beforeEach(() => {
  vi.clearAllMocks();
  isBotMock.mockResolvedValue(false);
  hitThrottleMock.mockResolvedValue(true);
  ingestMock.mockResolvedValue({ ok: true, leadId: 'lead-1', isReturn: false });
  readAttributionMock.mockReturnValue(ATTRIBUTION);
  sendMock.mockResolvedValue({ data: { id: 'x' }, error: null });
});

describe('POST /api/contact/service', () => {
  it('invalid JSON returns 400', async () => {
    const res = await POST(postRequest('nope'));
    expect(res.status).toBe(400);
    expect(await res.json()).toEqual({ error: 'invalid_payload' });
  });

  it('honeypot filled returns silent ok without writes', async () => {
    const res = await POST(postRequest(validPayload({ website: 'http://spam.tld' })));
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: true });
    expect(ingestMock).not.toHaveBeenCalled();
    expect(sendMock).not.toHaveBeenCalled();
  });

  it('throttle exceeded returns 429', async () => {
    hitThrottleMock.mockResolvedValue(false);
    const res = await POST(postRequest(validPayload()));
    expect(res.status).toBe(429);
    expect(await res.json()).toEqual({ error: 'rate_limited' });
    expect(ingestMock).not.toHaveBeenCalled();
  });

  it('invalid body returns 400', async () => {
    const res = await POST(postRequest(validPayload({ email: 'nope' })));
    expect(res.status).toBe(400);
    expect(ingestMock).not.toHaveBeenCalled();
  });

  it('ingests the lead with phone, payload and cookie attribution, returns eventId', async () => {
    const res = await POST(
      postRequest(validPayload({ gclid: 'FORGED', eventId: 'forged' }), {
        cookie: 'sv_consent=accepted',
        'x-forwarded-for': '1.2.3.4',
      }),
    );
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({
      ok: true,
      eventId: eventIdFor('lead-1', 'lead_submitted'),
    });
    expect(readAttributionMock).toHaveBeenCalledWith('sv_consent=accepted');
    expect(ingestMock).toHaveBeenCalledTimes(1);
    expect(ingestMock.mock.calls[0][0]).toMatchObject({
      channel: 'contact',
      telephone: '06 07 18 41 33',
      payload: { projectType: 'Service : site-vitrine', message: 'Refaire mon site', page: 'site-vitrine' },
      consentRgpd: null,
      attribution: ATTRIBUTION,
    });
    expect(JSON.stringify(ingestMock.mock.calls[0][0])).not.toContain('FORGED');
  });

  it('ingest failure still returns ok without eventId and sends e-mails', async () => {
    ingestMock.mockResolvedValue({ ok: false });
    const res = await POST(postRequest(validPayload()));
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: true });
    expect(sendMock).toHaveBeenCalledTimes(2);
  });

  it('Resend error returns 502', async () => {
    sendMock.mockResolvedValue({ data: null, error: { message: 'boom' } });
    const res = await POST(postRequest(validPayload()));
    expect(res.status).toBe(502);
    expect(await res.json()).toEqual({ error: 'send_failed' });
  });

  it('e-mails escape fields and include phone, page, need', async () => {
    await POST(postRequest(validPayload()));
    const agency = sendMock.mock.calls.map((c) => c[0]).find((p) => p.to === 'contact@sevalys.com')!;
    const prospect = sendMock.mock.calls.map((c) => c[0]).find((p) => p.to !== 'contact@sevalys.com')!;
    expect(agency.subject).toBe('Nouveau contact (page site-vitrine)');
    expect(agency.html).toContain('Jean &lt;b&gt;Dupont&lt;/b&gt;');
    expect(agency.html).not.toContain('<b>Dupont');
    expect(agency.html).toContain('06 07 18 41 33');
    expect(agency.html).toContain('Refaire mon site');
    expect(prospect.subject).toBe('On a bien reçu votre message');
  });

  it('phone absent shows « non renseigné » and returning lead subject', async () => {
    ingestMock.mockResolvedValue({ ok: true, leadId: 'lead-1', isReturn: true });
    await POST(postRequest(validPayload({ telephone: '' })));
    expect(ingestMock.mock.calls[0][0].telephone).toBeNull();
    const agency = sendMock.mock.calls.map((c) => c[0]).find((p) => p.to === 'contact@sevalys.com')!;
    expect(agency.subject).toBe('Lead revenu (page site-vitrine)');
    expect(agency.html).toContain('non renseigné');
  });
});

describe('BotID', () => {
  it('robot : 403, aucun lead ni e-mail', async () => {
    isBotMock.mockResolvedValue(true);
    const res = await POST(postRequest(validPayload()));
    expect(res.status).toBe(403);
    expect(await res.json()).toEqual({ error: 'access_denied' });
    expect(ingestMock).not.toHaveBeenCalled();
    expect(sendMock).not.toHaveBeenCalled();
    expect(hitThrottleMock).not.toHaveBeenCalled();
  });

  it('honeypot rempli : réponse silencieuse inchangée, BotID non appelé', async () => {
    const res = await POST(postRequest(validPayload({ website: 'x' })));
    expect(res.status).toBe(200);
    expect(isBotMock).not.toHaveBeenCalled();
  });
});
