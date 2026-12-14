import { buildGoogleAdsCsv } from '@/lib/ads/googleAds';
import { loadConversionExport } from '@/lib/server/ads/conversionsExport';
import { requireAdmin } from '@/lib/server/auth/dal';
import { parseRange } from '../range';

export const dynamic = 'force-dynamic';

// Téléchargement du fichier d'importation Google Ads. Un route handler n'est pas
// couvert par le layout admin : l'accès est donc revérifié ici (anonyme -> redirection).
// Le journal est append-only et rien n'est marqué « exporté » : un nouvel export du
// même intervalle est sans risque, Google déduplique sur l'Order ID (event_id).
export async function GET(request: Request): Promise<Response> {
  const ctx = await requireAdmin();
  const url = new URL(request.url);
  const range = parseRange({
    from: url.searchParams.get('from') ?? undefined,
    to: url.searchParams.get('to') ?? undefined,
  });
  const kind = url.searchParams.get('kind') === 'braid' ? 'braid' : 'gclid';

  let rows;
  try {
    rows = await loadConversionExport(ctx.supabase, range);
  } catch {
    return new Response('Lecture impossible', {
      status: 500,
      headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' },
    });
  }

  // BOM UTF-8 pour les accents des noms de conversion (à retirer si Google le refuse).
  const body = '\uFEFF' + buildGoogleAdsCsv(rows, kind);
  const day = range.toStr;
  const filename = kind === 'braid' ? `conversions-google-ads-braid-${day}.csv` : `conversions-google-ads-${day}.csv`;
  return new Response(body, {
    status: 200,
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': `attachment; filename="${filename}"`,
      'Cache-Control': 'no-store',
    },
  });
}
