import type { Metadata } from 'next';
import AdminNav from '@/components/admin/AdminNav';
import ShellFooter from '@/components/portal/ShellFooter';
import ShellHeader from '@/components/portal/ShellHeader';
import ShellMain from '@/components/portal/ShellMain';
import SignOutButton from '@/components/portal/SignOutButton';
import {
  GOOGLE_ADS_BROWSER_CONVERSIONS,
  GOOGLE_ADS_CONVERSION_NAMES,
  centsToDecimal,
  formatParisTime,
  type ExportRow,
  type ExportStatus,
} from '@/lib/ads/googleAds';
import { loadConversionExport } from '@/lib/server/ads/conversionsExport';
import { requireAdmin } from '@/lib/server/auth/dal';
import { parseRange } from './range';
import '@/components/admin/admin.css';
import '@/components/admin/leads/leads.css';
import '@/components/admin/links/links.css';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = {
  title: 'Conversions Google Ads',
  robots: { index: false, follow: false },
};

const STATUS_LABELS: Record<ExportStatus, string> = {
  exportable: 'Exportable',
  no_click_id: 'Sans identifiant de clic',
  invalid_click_id: 'Identifiant invalide',
  too_old: 'Trop ancien (plus de 90 jours)',
  before_click: 'Antérieur au clic',
  test_fixture: 'Identité de test',
  erased: 'Effacé',
};

// Jamais l'identifiant en entier à l'écran : type + 6 derniers caractères.
function clickLabel(row: ExportRow): string {
  if (!row.click) return 'Aucun';
  return `${row.click.kind} …${row.click.value.slice(-6)}`;
}

type SearchParams = Promise<{ from?: string | string[]; to?: string | string[] }>;

export default async function AdminConversionsPage({ searchParams }: { searchParams: SearchParams }) {
  const ctx = await requireAdmin();
  const params = await searchParams;
  const range = parseRange(params);

  let rows: ExportRow[] = [];
  let failed = false;
  try {
    rows = await loadConversionExport(ctx.supabase, range);
  } catch {
    failed = true;
  }

  const exportable = rows.filter((r) => r.status === 'exportable' && r.click);
  const gclidCount = exportable.filter((r) => r.click?.kind === 'gclid').length;
  const braidCount = exportable.length - gclidCount;
  const qs = `from=${range.fromStr}&to=${range.toStr}`;

  return (
    <>
      <ShellHeader variant="admin" title="Sèvalys · Administration" actions={<SignOutButton />} />
      <ShellMain width="admin">
        <div className="pt-admin">
          <AdminNav current="conversions" />
          <section className="pt-card" aria-labelledby="conversions-title">
            <h1 id="conversions-title" className="pt-heading pt-admin-title-tight">
              Conversions Google Ads
            </h1>
            <p className="pt-helper pt-admin-lede">
              Fichier d&apos;importation des conversions hors ligne. Dans Google Ads, créez deux actions
              importées, principales : « {GOOGLE_ADS_CONVERSION_NAMES.lead_submitted} » et «{' '}
              {GOOGLE_ADS_CONVERSION_NAMES.deal_signed} ». Les actions « {GOOGLE_ADS_BROWSER_CONVERSIONS.form} »
              et « {GOOGLE_ADS_BROWSER_CONVERSIONS.call} » sont des actions secondaires du tag, elles ne passent
              pas par ce fichier.
            </p>
            <p className="pt-helper pt-admin-lede">
              Google n&apos;accepte une conversion que dans les 90 jours suivant le clic. Un visiteur qui a
              refusé les cookies n&apos;a pas d&apos;identifiant de clic : il n&apos;apparaît jamais dans
              l&apos;export. Réexporter une période est sans risque, Google déduplique sur l&apos;identifiant de
              commande.
            </p>

            <form method="get" className="pt-admin-my-16">
              <div className="pt-field">
                <label className="pt-label" htmlFor="conv-from">Du</label>
                <input id="conv-from" name="from" type="date" className="pt-input" defaultValue={range.fromStr} />
              </div>
              <div className="pt-field">
                <label className="pt-label" htmlFor="conv-to">Au (inclus)</label>
                <input id="conv-to" name="to" type="date" className="pt-input" defaultValue={range.toStr} />
              </div>
              <button type="submit" className="pt-btn-primary">Afficher</button>
            </form>

            <p>
              <a className="pt-btn-text" href={`/admin/conversions/export?${qs}`}>
                Télécharger le CSV (gclid)
              </a>{' '}
              ({gclidCount} ligne{gclidCount > 1 ? 's' : ''} exportable{gclidCount > 1 ? 's' : ''})
            </p>
            <p>
              <a className="pt-btn-text" href={`/admin/conversions/export?${qs}&kind=braid`}>
                Télécharger le CSV (gbraid / wbraid)
              </a>{' '}
              ({braidCount} ligne{braidCount > 1 ? 's' : ''} exportable{braidCount > 1 ? 's' : ''})
            </p>
            <p className="pt-helper">
              Fichier gbraid / wbraid : en-têtes à confirmer avec le modèle Google (Objectifs, Conversions,
              Importations, Voir les modèles) avant l&apos;import.
            </p>

            {failed ? (
              <p role="alert">Lecture impossible. Réessayez dans un instant.</p>
            ) : rows.length === 0 ? (
              <p>Aucune conversion sur la période.</p>
            ) : (
              <div className="pt-link-scroll" role="region" aria-label="Conversions de la période" tabIndex={0}>
                <table className="pt-table pt-admin-table" role="table">
                  <caption className="pt-sr-only">Conversions de la période</caption>
                  <thead role="rowgroup">
                    <tr role="row">
                      <th scope="col" role="columnheader">Date</th>
                      <th scope="col" role="columnheader">Conversion</th>
                      <th scope="col" role="columnheader">Source / campagne</th>
                      <th scope="col" role="columnheader">Identifiant de clic</th>
                      <th scope="col" role="columnheader">Valeur</th>
                      <th scope="col" role="columnheader">Statut</th>
                    </tr>
                  </thead>
                  <tbody role="rowgroup">
                    {rows.map((r) => (
                      <tr key={r.eventId} role="row">
                        <th scope="row" role="rowheader" data-label="Date">
                          {formatParisTime(new Date(r.occurredAt))}
                        </th>
                        <td role="cell" data-label="Conversion">{r.conversionName}</td>
                        <td role="cell" data-label="Source / campagne" className="pt-link-mono">
                          {r.sourceSource}
                          {r.sourceCampaign ? ` / ${r.sourceCampaign}` : ''}
                        </td>
                        <td role="cell" data-label="Identifiant de clic" className="pt-link-mono">
                          {clickLabel(r)}
                        </td>
                        <td role="cell" data-label="Valeur">
                          {r.valueCents !== null ? `${centsToDecimal(r.valueCents)} €` : 'Non renseignée'}
                        </td>
                        <td role="cell" data-label="Statut">{STATUS_LABELS[r.status]}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </div>
      </ShellMain>
      <ShellFooter />
    </>
  );
}
