import { ArrowRight, Star } from 'lucide-react';
import { getGoogleRating } from '@/lib/googleRating';
import {
  GOOGLE_CONSULTED_AT,
  GOOGLE_PROFILE_URL,
  googleReviews,
  type GoogleReview,
} from '@/data/googleReviews';

// Avis Google affichés à part des avis vérifiés du site : libellé explicite « non vérifiés par Sèvalys »,
// lien vers la fiche Google, aucune donnée structurée (voir src/data/googleReviews.ts).

const dateFmt = new Intl.DateTimeFormat('fr-FR', { dateStyle: 'long', timeZone: 'Europe/Paris' });

function Stars({ rating }: { rating: number }) {
  return (
    <span className="inline-flex gap-0.5" aria-hidden="true">
      {[1, 2, 3, 4, 5].map((n) =>
        n <= rating ? (
          <Star key={n} size={18} fill="var(--acid)" stroke="var(--acid)" />
        ) : (
          <Star key={n} size={18} fill="none" stroke="var(--pt-border-strong)" />
        ),
      )}
    </span>
  );
}

export function GoogleReviewsView({
  reviews,
  rating,
  count,
}: {
  reviews: GoogleReview[];
  rating: number;
  count: number;
}) {
  if (reviews.length === 0) return null;
  const consulted = dateFmt.format(new Date(`${GOOGLE_CONSULTED_AT}T12:00:00Z`));
  return (
    <section className="google-reviews border-t border-[var(--line)]" id="avis-google" aria-labelledby="google-reviews-title">
      <div className="wrap">
        <p className="mb-3 font-mono text-xs uppercase tracking-[0.3em] text-[var(--acid)]/70">
          {'// AVIS GOOGLE'}
        </p>
        <h2 id="google-reviews-title" className="mb-2 text-2xl font-medium text-[var(--ink)]">
          Ce que disent nos clients sur Google
        </h2>
        <p className="mb-6 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-[var(--ink-dim)]">
          <Stars rating={Math.round(rating)} />
          <span className="tabular font-medium text-[var(--ink)]">
            {rating.toFixed(1).replace('.', ',')}&nbsp;sur&nbsp;5
          </span>
          <span>
            · {count}&nbsp;avis sur la fiche Google de Sèvalys
          </span>
        </p>
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 min-[1100px]:grid-cols-3">
          {reviews.map((r) => (
            <figure
              key={r.id}
              className="flex flex-col gap-4 rounded-xl border border-[var(--line)] bg-[var(--bg-2)] p-6"
            >
              <div className="flex items-center gap-2">
                <Stars rating={r.rating} />
                <span className="sr-only">Note : {r.rating} sur 5</span>
              </div>
              <blockquote className="text-base leading-relaxed text-[var(--ink)]">{r.text}</blockquote>
              <figcaption className="text-sm font-medium text-[var(--ink-dim)]">
                {r.author} · visite en {r.visited}
              </figcaption>
            </figure>
          ))}
        </div>
        <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm">
          <a
            href={GOOGLE_PROFILE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[44px] items-center gap-1 text-[var(--ink)] underline underline-offset-2"
          >
            Voir les avis sur Google
            <ArrowRight size={16} aria-hidden="true" />
          </a>
          <p className="text-[var(--ink-dim)]">
            Avis publiés sur Google, non vérifiés par Sèvalys. Relevé du {consulted}.
          </p>
        </div>
      </div>
    </section>
  );
}

// Note et nombre d'avis : relus chaque jour sur Google (Places API) quand la clé est configurée, sinon valeurs statiques.
// Les textes des avis restent ceux de src/data/googleReviews.ts (recopiés, relevé daté).
export default async function GoogleReviews() {
  const { rating, count } = await getGoogleRating();
  return <GoogleReviewsView reviews={googleReviews} rating={rating} count={count} />;
}
