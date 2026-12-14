import 'server-only';
// Chargeur admin de l'export hors ligne Google Ads (ADS2-06).
// Lectures via le client RLS de l'admin appelant.
// Le journal est append-only : rien n'est marqué « exporté », Google
// déduplique grâce à l'Order ID (event_id, UUIDv5 stable).
// Zone prix : value_cents reste dans src/lib/server.
import type { SupabaseClient } from '@supabase/supabase-js';
import {
  GOOGLE_ADS_CONVERSION_NAMES,
  classifyExportRow,
  resolveLeadClickId,
  type ExportRow,
  type TouchLike,
} from '@/lib/ads/googleAds';

type EventRow = {
  event_id: string;
  lead_id: string;
  event_name: 'lead_submitted' | 'deal_signed';
  occurred_at: string;
  source_source: string | null;
  source_campaign: string | null;
  click_ids: Record<string, string> | null;
  value_cents: number | string | null;
  currency: string | null;
};
type LeadRow = { id: string; first_touch: TouchLike | null; last_touch: TouchLike | null; erased_at: string | null };
type ContactRow = { lead_id: string; email_norm: string | null };
type SubmittedRow = { lead_id: string; click_ids: Record<string, string> | null };

const MAX_EVENTS = 5000;

export async function loadConversionExport(
  supabase: SupabaseClient,
  range: { from: Date; to: Date },
): Promise<ExportRow[]> {
  const ev = await supabase
    .from('sv_conversion_events')
    .select('event_id, lead_id, event_name, occurred_at, source_source, source_campaign, click_ids, value_cents, currency')
    .in('event_name', ['lead_submitted', 'deal_signed'])
    .gte('occurred_at', range.from.toISOString())
    .lt('occurred_at', range.to.toISOString())
    .order('occurred_at', { ascending: true })
    .limit(MAX_EVENTS);
  if (ev.error) throw new Error('conversions_export_read_failed');
  const events = (ev.data ?? []) as unknown as EventRow[];
  if (events.length === 0) return [];

  const leadIds = [...new Set(events.map((e) => e.lead_id))];
  const [leadsRes, contactsRes, submittedRes] = await Promise.all([
    supabase.from('sv_leads').select('id, first_touch, last_touch, erased_at').in('id', leadIds),
    supabase.from('sv_lead_contacts').select('lead_id, email_norm').in('lead_id', leadIds),
    // Tous les lead_submitted de ces leads, même hors période, pour résoudre le clic.
    supabase.from('sv_conversion_events').select('lead_id, click_ids').eq('event_name', 'lead_submitted').in('lead_id', leadIds),
  ]);
  if (leadsRes.error || contactsRes.error || submittedRes.error) throw new Error('conversions_export_read_failed');

  const leads = new Map(((leadsRes.data ?? []) as unknown as LeadRow[]).map((l) => [l.id, l]));
  const emails = new Map<string, string[]>();
  for (const c of (contactsRes.data ?? []) as unknown as ContactRow[]) {
    if (!c.email_norm) continue;
    emails.set(c.lead_id, [...(emails.get(c.lead_id) ?? []), c.email_norm]);
  }
  const submitted = new Map<string, Record<string, string>>();
  for (const s of (submittedRes.data ?? []) as unknown as SubmittedRow[]) {
    if (s.click_ids && !submitted.has(s.lead_id)) submitted.set(s.lead_id, s.click_ids);
  }

  return events.map((e) => {
    const lead = leads.get(e.lead_id);
    // Même résolution pour tous les événements d'un lead.
    const click = resolveLeadClickId({
      submittedClickIds: submitted.get(e.lead_id) ?? null,
      lastTouch: lead?.last_touch ?? null,
      firstTouch: lead?.first_touch ?? null,
    });
    const valueCents = e.value_cents === null || e.value_cents === undefined ? null : Number(e.value_cents);
    return {
      eventId: e.event_id,
      leadId: e.lead_id,
      eventName: e.event_name,
      conversionName: GOOGLE_ADS_CONVERSION_NAMES[e.event_name],
      occurredAt: e.occurred_at,
      valueCents,
      currency: e.currency === 'EUR' ? 'EUR' : null,
      sourceSource: e.source_source ?? '',
      sourceCampaign: e.source_campaign ?? null,
      click,
      status: classifyExportRow({
        leadId: e.lead_id,
        erased: !!lead?.erased_at,
        contactEmails: emails.get(e.lead_id) ?? [],
        occurredAt: e.occurred_at,
        click,
      }),
    } satisfies ExportRow;
  });
}
