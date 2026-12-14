// Export hors ligne des conversions vers Google Ads (ADS2-06).
//
// Module pur : aucun import next/*, supabase ou node:*. Le chargeur serveur
// (src/lib/server/ads/conversionsExport.ts) fournit les lignes, ce module
// décide de ce qui part dans le fichier d'importation.
// Zone prix : on n'utilise que valueCents (camelCase), jamais le jeton snake_case.

export const GOOGLE_ADS_CONVERSION_NAMES = {
  lead_submitted: 'Lead créé',
  deal_signed: 'Devis signé',
} as const;

// Actions du tag navigateur (secondaires) : noms seuls, pour docs et libellés admin.
export const GOOGLE_ADS_BROWSER_CONVERSIONS = {
  form: 'Formulaire envoyé',
  call: 'Clic Appeler',
} as const;

export const GOOGLE_ADS_TIMEZONE = 'Europe/Paris';

// En-têtes vérifiés (support.google.com/google-ads/answer/7014069).
export const GCLID_HEADERS = [
  'Google Click ID',
  'Conversion Name',
  'Conversion Time',
  'Conversion Value',
  'Conversion Currency',
  'Order ID',
] as const;

// ATTENTION : les pages d'aide Google ne listent pas ces noms de colonnes
// (RESEARCH A2). À remplacer par les en-têtes du modèle téléchargé depuis
// Google Ads (Objectifs > Conversions > Importations > Voir les modèles)
// dès que le compte existe.
export const BRAID_HEADERS_ASSUMED = [
  'GBRAID',
  'WBRAID',
  'Conversion Name',
  'Conversion Time',
  'Conversion Value',
  'Conversion Currency',
  'Order ID',
] as const;

// Fenêtre d'attribution : 90 jours après le clic.
export const CLICK_WINDOW_MS = 90 * 24 * 3600 * 1000;

// Identité de test permanente exclue par e-mail (anatholyb+sv-test@gmail.com,
// contact@sevalys.com, PROJECT.md « Permanent test fixtures »). Ajouter ici les
// ids de leads de test trouvés pendant la vérification.
export const TEST_LEAD_IDS: readonly string[] = [];

export type ClickIdKind = 'gclid' | 'gbraid' | 'wbraid';
export type ResolvedClickId = { kind: ClickIdKind; value: string; clickAt: number | null };
export type ExportStatus =
  | 'exportable'
  | 'no_click_id'
  | 'invalid_click_id'
  | 'too_old'
  | 'before_click'
  | 'test_fixture'
  | 'erased';

export type ExportRow = {
  eventId: string;
  leadId: string;
  eventName: 'lead_submitted' | 'deal_signed';
  conversionName: string;
  occurredAt: string;
  valueCents: number | null;
  currency: 'EUR' | null;
  sourceSource: string;
  sourceCampaign: string | null;
  click: ResolvedClickId | null;
  status: ExportStatus;
};

export type TouchLike = { params?: Record<string, string | undefined> | null; at?: number | null };

const CLICK_KINDS: readonly ClickIdKind[] = ['gclid', 'gbraid', 'wbraid'];
const CLICK_ID_RE = /^[A-Za-z0-9_-]{16,200}$/;

export function isValidClickId(value: string): boolean {
  return CLICK_ID_RE.test(value);
}

// Heure murale de Paris « YYYY-MM-DD HH:mm:ss », juste en hiver comme en été.
const parisFormatter = new Intl.DateTimeFormat('sv-SE', {
  timeZone: GOOGLE_ADS_TIMEZONE,
  hourCycle: 'h23',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
});

export function formatParisTime(date: Date): string {
  const parts: Record<string, string> = {};
  for (const p of parisFormatter.formatToParts(date)) parts[p.type] = p.value;
  return `${parts.year}-${parts.month}-${parts.day} ${parts.hour}:${parts.minute}:${parts.second}`;
}

export function centsToDecimal(cents: number): string {
  const sign = cents < 0 ? '-' : '';
  const abs = Math.abs(Math.round(cents));
  return `${sign}${Math.floor(abs / 100)}.${String(abs % 100).padStart(2, '0')}`;
}

function pickKind(source: Record<string, string | undefined> | null | undefined) {
  if (!source) return null;
  for (const kind of CLICK_KINDS) {
    const v = source[kind];
    if (typeof v === 'string' && v.length > 0) return { kind, value: v };
  }
  return null;
}

// Un seul identifiant de clic par lead, pour tous ses événements :
// lead_submitted d'abord, puis dernière touche, puis première touche.
export function resolveLeadClickId(input: {
  submittedClickIds: Record<string, string | undefined> | null;
  lastTouch: TouchLike | null;
  firstTouch: TouchLike | null;
}): ResolvedClickId | null {
  const picked =
    pickKind(input.submittedClickIds) ?? pickKind(input.lastTouch?.params) ?? pickKind(input.firstTouch?.params);
  if (!picked) return null;
  let clickAt: number | null = null;
  for (const t of [input.lastTouch, input.firstTouch]) {
    if (t?.params?.[picked.kind] === picked.value && typeof t.at === 'number') {
      clickAt = t.at;
      break;
    }
  }
  return { kind: picked.kind, value: picked.value, clickAt };
}

export function classifyExportRow(input: {
  leadId: string;
  erased: boolean;
  contactEmails: string[];
  occurredAt: string;
  click: ResolvedClickId | null;
}): ExportStatus {
  if (input.erased) return 'erased';
  if (
    TEST_LEAD_IDS.includes(input.leadId) ||
    input.contactEmails.some((e) => e.includes('+sv-test') || e === 'contact@sevalys.com')
  ) {
    return 'test_fixture';
  }
  if (!input.click) return 'no_click_id';
  if (!isValidClickId(input.click.value)) return 'invalid_click_id';
  if (input.click.clickAt !== null) {
    const at = Date.parse(input.occurredAt);
    if (at < input.click.clickAt) return 'before_click';
    if (at - input.click.clickAt > CLICK_WINDOW_MS) return 'too_old';
  }
  return 'exportable';
}

// Échappement RFC 4180 + préfixe apostrophe contre l'injection de formules.
function csvField(raw: string): string {
  let v = raw;
  if (/^[=+\-@]/.test(v)) v = `'${v}`;
  if (/[",\r\n]/.test(v)) v = `"${v.replace(/"/g, '""')}"`;
  return v;
}

export function buildGoogleAdsCsv(rows: ExportRow[], kind: 'gclid' | 'braid'): string {
  const lines: string[] = [`Parameters:TimeZone=${GOOGLE_ADS_TIMEZONE}`];
  lines.push((kind === 'gclid' ? GCLID_HEADERS : BRAID_HEADERS_ASSUMED).join(','));
  for (const r of rows) {
    if (r.status !== 'exportable' || !r.click) continue;
    const isGclid = r.click.kind === 'gclid';
    if (isGclid !== (kind === 'gclid')) continue;
    // Jamais de valeur inventée pour Lead créé (phase 19 D-11).
    const value = r.valueCents !== null ? centsToDecimal(r.valueCents) : '';
    const currency = r.valueCents !== null ? (r.currency ?? 'EUR') : '';
    const time = formatParisTime(new Date(r.occurredAt));
    const common = [r.conversionName, time, value, currency, r.eventId];
    const fields =
      kind === 'gclid'
        ? [r.click.value, ...common]
        : [r.click.kind === 'gbraid' ? r.click.value : '', r.click.kind === 'wbraid' ? r.click.value : '', ...common];
    lines.push(fields.map(csvField).join(','));
  }
  return lines.join('\r\n') + '\r\n';
}
