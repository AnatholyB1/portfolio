import { describe, expect, it } from 'vitest';
import {
  BRAID_HEADERS_ASSUMED,
  GCLID_HEADERS,
  GOOGLE_ADS_BROWSER_CONVERSIONS,
  GOOGLE_ADS_CONVERSION_NAMES,
  buildGoogleAdsCsv,
  centsToDecimal,
  classifyExportRow,
  formatParisTime,
  isValidClickId,
  resolveLeadClickId,
  type ExportRow,
} from './googleAds';

const GCLID = 'Cj0KCQiA_abc-DEF1234567';
const DAY = 24 * 3600 * 1000;

const row = (over: Partial<ExportRow> = {}): ExportRow => ({
  eventId: 'ev-1',
  leadId: 'lead-1',
  eventName: 'lead_submitted',
  conversionName: 'Lead créé',
  occurredAt: '2026-12-14T08:41:02Z',
  valueCents: null,
  currency: null,
  sourceSource: 'google',
  sourceCampaign: null,
  click: { kind: 'gclid', value: GCLID, clickAt: null },
  status: 'exportable',
  ...over,
});

describe('constants', () => {
  it('exposes conversion names', () => {
    expect(GOOGLE_ADS_CONVERSION_NAMES).toEqual({ lead_submitted: 'Lead créé', deal_signed: 'Devis signé' });
    expect(GOOGLE_ADS_BROWSER_CONVERSIONS).toEqual({ form: 'Formulaire envoyé', call: 'Clic Appeler' });
    expect(GCLID_HEADERS[0]).toBe('Google Click ID');
    expect(BRAID_HEADERS_ASSUMED[0]).toBe('GBRAID');
  });
});

describe('formatParisTime', () => {
  it('winter UTC+1', () => {
    expect(formatParisTime(new Date('2026-12-14T08:41:02Z'))).toBe('2026-12-14 09:41:02');
  });
  it('summer UTC+2', () => {
    expect(formatParisTime(new Date('2026-07-01T14:05:11Z'))).toBe('2026-07-01 16:05:11');
  });
});

describe('centsToDecimal', () => {
  it('formats with two decimals', () => {
    expect(centsToDecimal(120000)).toBe('1200.00');
    expect(centsToDecimal(5)).toBe('0.05');
  });
});

describe('isValidClickId', () => {
  it('accepts base64url 16..200', () => {
    expect(isValidClickId(GCLID)).toBe(true);
  });
  it.each(['=HYPERLINK("x")', '+cmd', '@SUM(1)', '-1+1', 'short', 'a'.repeat(201), 'abc def ghi jkl mnop', 'abcdefghijklmnop,q'])(
    'rejects %s',
    (v) => {
      expect(isValidClickId(v)).toBe(false);
    },
  );
});

describe('resolveLeadClickId', () => {
  it('prefers lead_submitted click ids', () => {
    const r = resolveLeadClickId({
      submittedClickIds: { gclid: GCLID },
      lastTouch: { params: { gclid: 'OtherGclid1234567890' }, at: 5 },
      firstTouch: { params: { gclid: GCLID }, at: 1 },
    });
    expect(r).toEqual({ kind: 'gclid', value: GCLID, clickAt: 1 });
  });
  it('falls back to last touch then first touch', () => {
    expect(
      resolveLeadClickId({
        submittedClickIds: null,
        lastTouch: { params: { gbraid: 'GbraidValue1234567890' }, at: 9 },
        firstTouch: { params: { gclid: GCLID }, at: 1 },
      }),
    ).toEqual({ kind: 'gbraid', value: 'GbraidValue1234567890', clickAt: 9 });
    expect(
      resolveLeadClickId({ submittedClickIds: {}, lastTouch: null, firstTouch: { params: { wbraid: 'WbraidValue1234567890' }, at: 2 } }),
    ).toEqual({ kind: 'wbraid', value: 'WbraidValue1234567890', clickAt: 2 });
  });
  it('priority gclid > gbraid > wbraid within a source', () => {
    const r = resolveLeadClickId({
      submittedClickIds: null,
      lastTouch: { params: { wbraid: 'WbraidValue1234567890', gbraid: 'GbraidValue1234567890', gclid: GCLID }, at: 3 },
      firstTouch: null,
    });
    expect(r?.kind).toBe('gclid');
  });
  it('clickAt null when no touch carries the value', () => {
    const r = resolveLeadClickId({ submittedClickIds: { gclid: GCLID }, lastTouch: null, firstTouch: null });
    expect(r).toEqual({ kind: 'gclid', value: GCLID, clickAt: null });
  });
  it('ignores fbclid/ttclid and returns null', () => {
    expect(
      resolveLeadClickId({
        submittedClickIds: { fbclid: 'x'.repeat(20), ttclid: 'y'.repeat(20) },
        lastTouch: { params: { fbclid: 'z'.repeat(20) }, at: 1 },
        firstTouch: null,
      }),
    ).toBeNull();
  });
});

describe('classifyExportRow', () => {
  const clickAt = Date.parse('2026-12-01T00:00:00Z');
  const base = {
    leadId: 'lead-1',
    erased: false,
    contactEmails: ['client@example.com'],
    occurredAt: '2026-12-02T00:00:00Z',
    click: { kind: 'gclid', value: GCLID, clickAt } as const,
  };
  it('exportable', () => expect(classifyExportRow(base)).toBe('exportable'));
  it('erased first', () => expect(classifyExportRow({ ...base, erased: true, click: null })).toBe('erased'));
  it('test fixture by email', () => {
    expect(classifyExportRow({ ...base, contactEmails: ['anatholyb+sv-test@gmail.com'] })).toBe('test_fixture');
    expect(classifyExportRow({ ...base, contactEmails: ['contact@sevalys.com'] })).toBe('test_fixture');
  });
  it('no click / invalid click', () => {
    expect(classifyExportRow({ ...base, click: null })).toBe('no_click_id');
    expect(classifyExportRow({ ...base, click: { kind: 'gclid', value: '=1+1', clickAt: null } })).toBe('invalid_click_id');
  });
  it('before click', () => {
    expect(classifyExportRow({ ...base, occurredAt: '2026-11-30T00:00:00Z' })).toBe('before_click');
  });
  it('too old after 90 days', () => {
    expect(classifyExportRow({ ...base, occurredAt: new Date(clickAt + 91 * DAY).toISOString() })).toBe('too_old');
    expect(classifyExportRow({ ...base, occurredAt: new Date(clickAt + 89 * DAY).toISOString() })).toBe('exportable');
  });
  it('clickAt null skips window checks', () => {
    expect(classifyExportRow({ ...base, click: { kind: 'gclid', value: GCLID, clickAt: null } })).toBe('exportable');
  });
});

describe('buildGoogleAdsCsv', () => {
  it('builds gclid file with CRLF', () => {
    const csv = buildGoogleAdsCsv(
      [
        row(),
        row({
          eventId: 'ev-2',
          eventName: 'deal_signed',
          conversionName: 'Devis signé',
          occurredAt: '2027-01-20T15:05:11Z',
          valueCents: 120000,
          currency: 'EUR',
        }),
        row({ eventId: 'ev-3', status: 'too_old' }),
        row({ eventId: 'ev-4', click: { kind: 'gbraid', value: 'GbraidValue1234567890', clickAt: null } }),
      ],
      'gclid',
    );
    expect(csv.split('\r\n')).toEqual([
      'Parameters:TimeZone=Europe/Paris',
      'Google Click ID,Conversion Name,Conversion Time,Conversion Value,Conversion Currency,Order ID',
      `${GCLID},Lead créé,2026-12-14 09:41:02,,,ev-1`,
      `${GCLID},Devis signé,2027-01-20 16:05:11,1200.00,EUR,ev-2`,
      '',
    ]);
  });
  it('braid file', () => {
    const csv = buildGoogleAdsCsv(
      [
        row({ click: { kind: 'wbraid', value: 'WbraidValue1234567890', clickAt: null } }),
        row({ eventId: 'ev-5' }),
      ],
      'braid',
    );
    const lines = csv.split('\r\n');
    expect(lines[0]).toBe('Parameters:TimeZone=Europe/Paris');
    expect(lines[1]).toBe(BRAID_HEADERS_ASSUMED.join(','));
    expect(lines[2]).toBe(',WbraidValue1234567890,Lead créé,2026-12-14 09:41:02,,,ev-1');
    expect(lines.filter(Boolean)).toHaveLength(3);
  });
  it('header only when nothing exportable', () => {
    const csv = buildGoogleAdsCsv([row({ status: 'no_click_id', click: null })], 'gclid');
    expect(csv.split('\r\n').filter(Boolean)).toHaveLength(2);
  });
  it('escapes fields defensively', () => {
    const csv = buildGoogleAdsCsv([row({ conversionName: 'A,"B"' }), row({ eventId: '=x', conversionName: 'ok' })], 'gclid');
    expect(csv).toContain('"A,""B"""');
    expect(csv).toContain("'=x");
  });
});
