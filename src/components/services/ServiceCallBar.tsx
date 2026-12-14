'use client';

import type { Lang } from '@/lib/translations';
import { trackCallClick } from '@/lib/ads/track';
import { SERVICE_LEAD_COPY } from './serviceLeadCopy';

// Barre « Appeler » fixe, mobile uniquement (masquée dès 900px en CSS).
// Le spacer garde le pied de page visible au-dessus de la barre.
export default function ServiceCallBar({ page, lang }: { page: string; lang: Lang }) {
  const c = SERVICE_LEAD_COPY[lang];
  return (
    <>
      <div className="svc-callbar-spacer" aria-hidden="true" />
      <a
        className="svc-callbar"
        href="tel:+33607184133"
        onClick={() => trackCallClick(page)}
        aria-label={`${c.call} ${c.callNumber}`}
      >
        {c.call} {c.callNumber}
      </a>
    </>
  );
}
