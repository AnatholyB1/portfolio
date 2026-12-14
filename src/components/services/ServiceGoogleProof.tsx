'use client';

import { Star } from 'lucide-react';
import { GOOGLE_CONSULTED_AT, GOOGLE_PROFILE_URL, googleReviews } from '@/data/googleReviews';
import type { Lang } from '@/lib/translations';
import { useGoogleRating } from './GoogleRatingContext';
import { SERVICE_LEAD_COPY } from './serviceLeadCopy';

// Preuve sociale compacte : note, 3 avis Google, mention « non vérifiés ».
// Aucune donnée structurée (Google refuse les avis auto-publiés sur sa propre entreprise).

const LOCALES: Record<Lang, string> = { fr: 'fr-FR', en: 'en-GB', th: 'th-TH' };

function Stars({ rating }: { rating: number }) {
  return (
    <span className="svc-proof-stars" aria-hidden="true">
      {[1, 2, 3, 4, 5].map((n) => (
        <Star
          key={n}
          size={16}
          fill={n <= rating ? 'var(--acid)' : 'none'}
          stroke={n <= rating ? 'var(--acid)' : 'var(--pt-border-strong)'}
        />
      ))}
    </span>
  );
}

export default function ServiceGoogleProof({ lang }: { lang: Lang }) {
  const c = SERVICE_LEAD_COPY[lang];
  const { rating, count } = useGoogleRating();
  const consulted = new Intl.DateTimeFormat(LOCALES[lang], { dateStyle: 'long', timeZone: 'Europe/Paris' }).format(
    new Date(`${GOOGLE_CONSULTED_AT}T12:00:00Z`),
  );
  return (
    <aside className="svc-proof" aria-labelledby="svc-proof-title">
      <h2 id="svc-proof-title" className="svc-proof-title">{c.proofHeading}</h2>
      <p className="svc-proof-score">
        <span className="svc-proof-num">{rating.toFixed(1).replace('.', lang === 'fr' ? ',' : '.')}</span>
        <Stars rating={Math.round(rating)} />
        <span className="svc-proof-count">
          {count}&nbsp;{c.countLabel} · {c.ratingLabel}
        </span>
      </p>
      <div className="svc-proof-list">
        {googleReviews.slice(0, 3).map((r) => (
          <figure key={r.id} className="svc-proof-card">
            <Stars rating={r.rating} />
            <blockquote>{r.text}</blockquote>
            <figcaption>
              {r.author} · {c.visitedPrefix} {r.visited}
            </figcaption>
          </figure>
        ))}
      </div>
      <p className="svc-proof-note">
        {c.proofNotice} {consulted}.{' '}
        <a href={GOOGLE_PROFILE_URL} target="_blank" rel="noopener noreferrer">{c.proofProfile}</a>
      </p>
    </aside>
  );
}
