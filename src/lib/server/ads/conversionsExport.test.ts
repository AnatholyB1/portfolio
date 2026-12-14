import { describe, expect, it, vi } from 'vitest';

vi.mock('server-only', () => ({}));

import { loadConversionExport } from './conversionsExport';

const GCLID = 'Cj0KCQiA_abc-DEF1234567';
const GBRAID = 'GbraidValue1234567890';

type Result = { data: unknown; error: unknown };

// Client factice chaînable et « thenable » : chaque requête renvoie le résultat
// associé à sa table (et, pour le journal, au contenu du select).
function fakeClient(results: { events: Result; submitted: Result; leads: Result; contacts: Result }) {
  const seen: { table: string; select: string }[] = [];
  const from = vi.fn((table: string) => {
    let select = '';
    const chain: Record<string, unknown> = {};
    const pick = (): Result => {
      if (table === 'sv_leads') return results.leads;
      if (table === 'sv_lead_contacts') return results.contacts;
      return select.includes('event_id') ? results.events : results.submitted;
    };
    for (const m of ['eq', 'in', 'gte', 'lt', 'order', 'limit']) chain[m] = () => chain;
    chain.select = (s: string) => {
      select = s;
      seen.push({ table, select: s });
      return chain;
    };
    chain.then = (resolve: (r: Result) => unknown) => Promise.resolve(pick()).then(resolve);
    return chain;
  });
  return { supabase: { from } as never, seen };
}

const ok = (data: unknown): Result => ({ data, error: null });
const range = { from: new Date('2026-12-01T00:00:00Z'), to: new Date('2027-02-01T00:00:00Z') };

describe('loadConversionExport', () => {
  it('resolves click id from lead_submitted first, gbraid from touch, erased, test fixture', async () => {
    const { supabase, seen } = fakeClient({
      events: ok([
        { event_id: 'e-deal', lead_id: 'L1', event_name: 'deal_signed', occurred_at: '2026-12-20T10:00:00Z', source_source: 'google', source_campaign: 'c1', click_ids: { gclid: 'OtherGclid1234567890' }, value_cents: '120000', currency: 'EUR' },
        { event_id: 'e-lead', lead_id: 'L2', event_name: 'lead_submitted', occurred_at: '2026-12-10T10:00:00Z', source_source: 'google', source_campaign: null, click_ids: {}, value_cents: null, currency: null },
        { event_id: 'e-erased', lead_id: 'L3', event_name: 'lead_submitted', occurred_at: '2026-12-11T10:00:00Z', source_source: 'google', source_campaign: null, click_ids: { gclid: GCLID }, value_cents: null, currency: null },
        { event_id: 'e-test', lead_id: 'L4', event_name: 'lead_submitted', occurred_at: '2026-12-12T10:00:00Z', source_source: 'google', source_campaign: null, click_ids: { gclid: GCLID }, value_cents: null, currency: null },
      ]),
      submitted: ok([
        { lead_id: 'L1', click_ids: { gclid: GCLID } },
        { lead_id: 'L3', click_ids: { gclid: GCLID } },
      ]),
      leads: ok([
        { id: 'L1', first_touch: { params: { gclid: GCLID }, at: Date.parse('2026-12-01T00:00:00Z') }, last_touch: null, erased_at: null },
        { id: 'L2', first_touch: null, last_touch: { params: { gbraid: GBRAID }, at: Date.parse('2026-12-09T00:00:00Z') }, erased_at: null },
        { id: 'L3', first_touch: null, last_touch: null, erased_at: '2026-12-15T00:00:00Z' },
        { id: 'L4', first_touch: null, last_touch: null, erased_at: null },
      ]),
      contacts: ok([
        { lead_id: 'L1', email_norm: 'client@example.com' },
        { lead_id: 'L4', email_norm: 'anatholyb+sv-test@gmail.com' },
      ]),
    });
    const rows = await loadConversionExport(supabase, range);
    expect(rows).toHaveLength(4);
    const byId = Object.fromEntries(rows.map((r) => [r.eventId, r]));
    expect(byId['e-deal']).toMatchObject({
      conversionName: 'Devis signé',
      valueCents: 120000,
      currency: 'EUR',
      click: { kind: 'gclid', value: GCLID },
      status: 'exportable',
    });
    expect(byId['e-lead']).toMatchObject({ conversionName: 'Lead créé', valueCents: null, click: { kind: 'gbraid', value: GBRAID }, status: 'exportable' });
    expect(byId['e-erased'].status).toBe('erased');
    expect(byId['e-test'].status).toBe('test_fixture');
    expect(seen.map((s) => s.table)).toEqual(['sv_conversion_events', 'sv_leads', 'sv_lead_contacts', 'sv_conversion_events']);
  });

  it('returns [] when no event', async () => {
    const empty = ok([]);
    const { supabase } = fakeClient({ events: empty, submitted: empty, leads: empty, contacts: empty });
    expect(await loadConversionExport(supabase, range)).toEqual([]);
  });

  it('throws conversions_export_read_failed on any error', async () => {
    const bad: Result = { data: null, error: { message: 'x' } };
    const good = ok([]);
    const withEvent = ok([{ event_id: 'e', lead_id: 'L1', event_name: 'lead_submitted', occurred_at: '2026-12-10T10:00:00Z', source_source: 'google', source_campaign: null, click_ids: {}, value_cents: null, currency: null }]);
    await expect(loadConversionExport(fakeClient({ events: bad, submitted: good, leads: good, contacts: good }).supabase, range)).rejects.toThrow('conversions_export_read_failed');
    await expect(loadConversionExport(fakeClient({ events: withEvent, submitted: good, leads: bad, contacts: good }).supabase, range)).rejects.toThrow('conversions_export_read_failed');
    await expect(loadConversionExport(fakeClient({ events: withEvent, submitted: bad, leads: good, contacts: good }).supabase, range)).rejects.toThrow('conversions_export_read_failed');
  });
});
