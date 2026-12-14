import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { parseRange } from './range';

const route = readFileSync(new URL('./export/route.ts', import.meta.url), 'utf8');

describe('conversions export route source guards (T-20-25, T-20-26)', () => {
  it('re-checks admin access before reading and uses the RLS client', () => {
    const a = route.indexOf('requireAdmin()');
    const b = route.indexOf('loadConversionExport(');
    expect(a).toBeGreaterThan(-1);
    expect(b).toBeGreaterThan(a);
    expect(route).toContain('loadConversionExport(ctx.supabase, range)');
    expect(route).toContain('buildGoogleAdsCsv(rows, kind)');
  });

  it('is dynamic, never cached, served as an attachment', () => {
    expect(route).toContain("export const dynamic = 'force-dynamic'");
    expect(route).toContain("'Content-Type': 'text/csv; charset=utf-8'");
    expect(route).toContain('attachment; filename=');
    expect(route).toContain('conversions-google-ads-');
    expect(route).toContain('conversions-google-ads-braid-');
    expect(route).toContain("'Cache-Control': 'no-store'");
    expect(route).toContain('Lecture impossible');
  });

  it('never uses the service role', () => {
    expect(route).not.toMatch(/service_role|createSupabaseAdminClient/);
  });
});

describe('parseRange', () => {
  const now = new Date('2026-12-14T10:00:00Z');

  it('defaults to the last 90 Paris days, to exclusive after today', () => {
    const r = parseRange({}, now);
    expect(r.toStr).toBe('2026-12-14');
    expect(r.fromStr).toBe('2026-09-16');
    expect(r.to.toISOString()).toBe('2026-12-14T23:00:00.000Z');
    expect(r.from.toISOString()).toBe('2026-09-15T22:00:00.000Z');
  });

  it('uses Paris midnight (winter and summer offsets)', () => {
    const r = parseRange({ from: '2026-07-01', to: '2026-07-01' }, now);
    expect(r.from.toISOString()).toBe('2026-06-30T22:00:00.000Z');
    expect(r.to.toISOString()).toBe('2026-07-01T22:00:00.000Z');
    const w = parseRange({ from: '2026-01-10', to: '2026-01-11' }, now);
    expect(w.from.toISOString()).toBe('2026-01-09T23:00:00.000Z');
    expect(w.to.toISOString()).toBe('2026-01-11T23:00:00.000Z');
  });

  it('falls back to the default on invalid, inverted, partial or over-long ranges', () => {
    for (const p of [
      { from: 'abc', to: '2026-12-01' },
      { from: '2026-02-30', to: '2026-03-01' },
      { from: '2026-12-10', to: '2026-12-01' },
      { from: '2026-12-10' },
      { from: '2024-01-01', to: '2026-12-01' },
    ]) {
      expect(parseRange(p, now).toStr).toBe('2026-12-14');
    }
  });

  it('accepts a 366-day span', () => {
    const r = parseRange({ from: '2025-12-01', to: '2026-12-01' }, now);
    expect(r.fromStr).toBe('2025-12-01');
  });
});
