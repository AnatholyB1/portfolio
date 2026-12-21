'use client';
import Link from 'next/link';
import { useLanguage } from '@/context/LanguageContext';
import { services } from '@/data/services';
import { projects } from '@/data/projects';
import BrowserShot from '@/components/ui/BrowserShot';

// Offres mises en avant sur l'accueil, dans l'ordre des cartes de t.landing.servicesPreview.cards.
// Les autres services restent atteignables par la ligne « Aussi » et par /services.
const FEATURED_SLUGS = ['site-vitrine', 'seo-referencement', 'rebranding-site-premium', 'google-ads', 'agent-vocal-ia'];

// « Site internet, à partir de 500 € » : nom, mention et montant, pour donner au prix sa propre taille.
function splitPrice(title: string) {
  const m = title.match(/^(.*?),?\s+(à partir de|from|เริ่มต้น)\s*(.+)$/);
  return m ? { name: m[1], from: m[2], amount: m[3] } : { name: title, from: '', amount: '' };
}

function OfferLink({ s, className, children }: { s: { slug: string }; className: string; children: string }) {
  return (
    <Link className={className} href={`/services/${s.slug}`}>
      {children}
    </Link>
  );
}

export default function ServicesPreview() {
  const { t, lang } = useLanguage();
  const ts = t.landing.servicesPreview;
  const featured = FEATURED_SLUGS.map((slug) => services.find((s) => s.slug === slug)).filter(
    (s): s is (typeof services)[number] => Boolean(s),
  );
  const others = services.filter((s) => !FEATURED_SLUGS.includes(s.slug));
  const [site, seo, ...rest] = featured;
  const proof = projects[0];

  const title = (i: number) => {
    const { name, from, amount } = splitPrice(ts.cards[i].t);
    return (
      <h3>
        <span className="offer-name">{name}</span>{' '}
        {amount && (
          <span className="offer-price">
            <span className="offer-from">{from}</span>{' '}
            <span className="offer-amount">{amount.split('/')[0]}</span>
            {amount.includes('/') && <span className="offer-per">/{amount.split('/')[1]}</span>}
          </span>
        )}
      </h3>
    );
  };

  return (
    <section className="sec border-t" id="services-preview">
      <div className="wrap">
        <div className="offers-head" data-reveal>
          <h2 className="offers-title">
            {ts.title_l1} <span>{ts.title_l2_it}</span>
          </h2>
          <p className="sec-intro">{ts.intro}</p>
        </div>

        <div className="offers-board">
          <article className="offer-lead" data-reveal>
            <div className="offer-lead-text">
              {title(0)}
              <p>{ts.cards[0].d}</p>
              <OfferLink s={site} className="offer-button">{ts.cards[0].link}</OfferLink>
              <Link className="offer-guide" href="/guides/prix-site-vitrine">{ts.guide_price}</Link>
            </div>
            <BrowserShot src={proof.image} alt={`Site ${proof.name}, réalisé par Sèvalys`} host={proof.host} height={proof.imageHeight} sizes="(max-width: 900px) 100vw, 640px" />
          </article>

          <article className="offer-second" data-reveal>
            {title(1)}
            <p>{ts.cards[1].d}</p>
            <OfferLink s={seo} className="offer-link">{ts.cards[1].link}</OfferLink>
            <Link className="offer-guide" href="/guides/seo-local">{ts.guide_seo}</Link>
            {lang === 'fr' && (
              <Link className="offer-guide" href="/services/consultant-seo-tours">Consultant SEO à Tours : parler à une seule personne</Link>
            )}
          </article>
        </div>

        <ul className="offer-rows">
          {rest.map((s, i) => (
            <li key={s.slug} data-reveal>
              <h3>{ts.cards[i + 2].t}</h3>
              <p>{ts.cards[i + 2].d}</p>
              <Link className="offer-link" href={`/services/${s.slug}`}>{ts.cards[i + 2].link}</Link>
            </li>
          ))}
        </ul>

        <p className="offers-more" data-reveal>
          <span>{ts.others}</span>
          {others.map((s) => (
            <Link key={s.slug} href={`/services/${s.slug}`}>{t.services.pages.items[s.index].name}</Link>
          ))}
          <Link className="offers-all" href="/services">{ts.all}</Link>
        </p>
        <p className="offers-vat">{ts.vat}</p>
      </div>
    </section>
  );
}
