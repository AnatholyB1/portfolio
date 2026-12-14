import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { CONSENT_TEXT } from '@/lib/consent/text';
import { CONSENT_VERSION } from '@/lib/consent/constants';

const dir = new URL('../../supabase/migrations/', import.meta.url);

function stripComments(sql: string): string {
  return sql
    .split('\n')
    .map((line) => line.replace(/--.*$/, ''))
    .join('\n');
}

const funnelRaw = readFileSync(new URL('20261003010000_sv_consent_funnel.sql', dir), 'utf8');
const purgeRaw = readFileSync(new URL('20261003020000_sv_leads_backfill_purge.sql', dir), 'utf8');
const funnel = stripComments(funnelRaw);
const purge = stripComments(purgeRaw);
// Phase 20 : la version courante du texte de consentement est semée par sa propre migration.
const consentV2 = stripComments(
  readFileSync(new URL('20261214000000_sv_consent_v2.sql', dir), 'utf8'),
);

function fnBody(sql: string, name: string): string {
  const start = sql.indexOf(`function ${name}`);
  expect(start).toBeGreaterThan(-1);
  const end = sql.indexOf('revoke all on function', start);
  return sql.slice(start, end);
}

describe('leads migrations static checks (LEAD-06, LEAD-08, LEAD-09)', () => {
  it('seeds the exact current consent text of every locale (LEAD-09, phase 20)', () => {
    // sv_consent_log a une clé étrangère vers sv_consent_versions : la version courante
    // doit être semée mot pour mot, sinon /api/consent échoue (log_failed).
    expect(consentV2).toContain(`'${CONSENT_VERSION}'`);
    expect(consentV2).toContain('on conflict do nothing');
    for (const locale of ['fr', 'en', 'th'] as const) {
      expect(consentV2).toContain(`$c$${CONSENT_TEXT[locale].heading}$c$`);
      expect(consentV2).toContain(`$c$${CONSENT_TEXT[locale].body}$c$`);
    }
    // La version 2026-10-v1 reste semée par la migration d'origine (journal historique).
    expect(funnel).toContain('2026-10-v1');
  });

  it('purge spares converted and signed leads and never touches accounting', () => {
    const body = fnBody(purge, 'sv_private.purge_leads');
    expect(body).toContain('converted_client_id is null');
    expect(body).toContain("status <> 'signed'");
    expect(body).toContain("interval '12 months'");
    expect(body).toContain('sv_erase_lead');
    expect(body).not.toMatch(/invoice|facture/i);
  });

  it('backfill is idempotent and re-runnable (LEAD-06)', () => {
    const body = fnBody(purge, 'sv_private.backfill_legacy_prospects');
    expect(body).toContain('on conflict (legacy_prospect_id) do nothing');
    expect(body).toContain('not exists');
    expect(purge).toContain('select sv_private.backfill_legacy_prospects()');
    expect(purge).not.toMatch(/drop\s+table/i);
  });

  it('swaps the cron job', () => {
    expect(purge).toContain("cron.unschedule(jobid) from cron.job where jobname = 'purge-prospects-12mo'");
    expect(purge).toContain("'sv-purge-leads'");
  });

  it('funnel never reads contacts nor derives stages from current status (LEAD-08)', () => {
    const start = funnel.indexOf('create or replace view public.sv_funnel_v');
    expect(start).toBeGreaterThan(-1);
    const view = funnel.slice(start);
    expect(view).toContain('security_invoker = true');
    expect(view).not.toContain('sv_lead_contacts');
    expect(view).not.toMatch(/status\s*=/);
  });
});
