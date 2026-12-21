'use client';
// Corps partagé des pages de service (/services/[slug] et page consultant).
// Les blocs « lead » (formulaire court, preuve Google, barre Appeler) ne
// s'affichent que si leadPage est fourni (pages Google Ads).

import Link from 'next/link';
import Image from 'next/image';
import SeoCase from '@/components/services/SeoCase';
import { EXTRA_LINKS } from '@/data/maillage';
import { PAGE_REVIEWS } from '@/data/googleReviews';
import { useReveals } from '@/hooks/useReveals';
import { caseStudyProjects } from '@/data/projects';
import { getFeatureIcon } from '@/lib/serviceIcons';
import { translations } from '@/lib/translations';
import type { Lang, ServicePageContent } from '@/lib/translations';
import type { ServiceLeadPage } from '@/lib/contact-schema';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import BrowserShot from '@/components/ui/BrowserShot';
import RelatedGuides from '@/components/services/RelatedGuides';
import ServiceLeadForm from '@/components/services/ServiceLeadForm';
import ServiceGoogleProof from '@/components/services/ServiceGoogleProof';
import ServiceCallBar from '@/components/services/ServiceCallBar';
import {
  LongIntro,
  LongSections,
  StepsBlock,
  PricingBlock,
  AreasBlock,
  ProofProjectsBlock,
} from '@/components/services/ServiceLongBlocks';

// Libellés des appels à l'action : formulaire d'abord, diagnostic sur les problèmes.
const CTA = {
  fr: { quote: 'Demander mon devis gratuit', call: 'Ou appelez-nous', diag: 'Comment résoudre ce problème ? Faire le diagnostic' },
  en: { quote: 'Get my free quote', call: 'Or call us', diag: 'How to solve this? Take the diagnostic' },
  th: { quote: 'ขอใบเสนอราคาฟรี', call: 'หรือโทรหาเรา', diag: 'แก้ปัญหานี้อย่างไร? ทำแบบประเมิน' },
} as const;

// « À partir de » : montants déjà publiés sur ces pages.
const FROM_PRICE: Partial<Record<ServiceLeadPage, string>> = {
  'site-vitrine': 'Site vitrine à partir de 500 €',
  'seo-referencement': 'Référencement à partir de 300 € par mois',
  'consultant-seo-tours': 'Suivi à partir de 300 € par mois',
};

export type ServicePagesLabels = Omit<(typeof translations)['fr']['services']['pages'], 'items'>;

export default function ServicePageView({
  copy,
  labels: p,
  lang,
  featureIcons,
  caseStudyProjectIndex,
  backHref = '/services',
  leadPage,
  slug,
}: {
  copy: ServicePageContent;
  labels: ServicePagesLabels;
  lang: Lang;
  featureIcons: readonly string[];
  caseStudyProjectIndex: number | null;
  backHref?: string;
  leadPage?: ServiceLeadPage;
  slug?: string;
}) {
  useReveals();
  const ctaSecondaryHref = leadPage ? '#demande' : '/#contact';
  const proofProjects = (copy.proofProjects ?? [])
    .map((i) => caseStudyProjects[i])
    .filter((pr): pr is (typeof caseStudyProjects)[number] => pr !== undefined);
  const cta = CTA[lang];
  const links = [...(copy.internalLinks ?? []), ...(lang === 'fr' && slug ? EXTRA_LINKS[slug] ?? [] : [])];
  const review = slug ? PAGE_REVIEWS[slug] : undefined;
  const seoPage = leadPage === 'seo-referencement' || leadPage === 'consultant-seo-tours';

  return (
    <>
      <Navbar />
      <main>
        <section className="svc-hero">
          <div className="wrap">
            <Link href={backHref} className="crumb-back">{p.back}</Link>
            <div className="svc-hero-grid">
              <div>
                <h1 className="svc-h1">
                  {copy.h1Lead} <em className="it">{copy.h1Benefit}</em>
                </h1>
                <p className="svc-sub">{copy.sub}</p>
              </div>
              <div className="svc-answer">
                <span className="label">{p.answerLabel}</span>
                <p>{copy.directAnswer}</p>
              </div>
            </div>
            <div className="svc-ctas">
              <Link href={ctaSecondaryHref} className="btn btn-primary">{cta.quote}</Link>
              <a href="tel:+33607184133" className="btn btn-ghost">{cta.call} : 06 07 18 41 33</a>
            </div>
            {lang === 'fr' && leadPage && <p className="svc-note">{FROM_PRICE[leadPage]}</p>}
          </div>
        </section>

        {leadPage && (
          <section>
            <div className="wrap svc-lead">
              <ServiceLeadForm page={leadPage} lang={lang} />
              <ServiceGoogleProof lang={lang} />
              {seoPage && (
                <figure className="svc-person">
                  <Image src="/anatholy-bricon-400.jpg" alt="Anatholy Bricon" width={96} height={96} />
                  <figcaption>Anatholy Bricon, Sèvalys</figcaption>
                </figure>
              )}
            </div>
          </section>
        )}

        <LongIntro paragraphs={copy.longIntro} />

        <section className="svc-sec">
          <div className="wrap">
            <h2 className="svc-h2">{p.headings.probleme}</h2>
            <div className="svc-problems">
              {copy.problems.map((item, i) => (
                <div className="problem-card" data-reveal data-reveal-delay={String(i)} key={i}>
                  <span className="pn">{item.n}</span>
                  <h3>{item.title}</h3>
                  <p>{item.desc}</p>
                </div>
              ))}
            </div>
            <Link href="/simulateur" className="svc-crosslink">{cta.diag}</Link>
          </div>
        </section>

        <section className="svc-sec">
          <div className="wrap">
            <div className="svc-split">
            <h2 className="svc-h2">{p.headings.fonctionnement}</h2>
            <div className="feat-grid">
              {copy.features.map((f, j) => {
                const Icon = getFeatureIcon(featureIcons[j]);
                return (
                  <div className="feat-item" data-reveal data-reveal-delay={String(j % 4)} key={j}>
                    <span className="feat-icon"><Icon size={22} strokeWidth={1.75} /></span>
                    <p>{f}</p>
                  </div>
                );
              })}
            </div>
            </div>
          </div>
        </section>

        <section className="svc-sec svc-paper">
          <div className="wrap">
            <div className="svc-split">
              <h2 className="svc-h2">{p.headings.enjeux}</h2>
              <div>
                {copy.enjeux.map((e, i) => (
                  <p className="svc-body" key={i}>{e}</p>
                ))}
              </div>
            </div>
          </div>
        </section>

        <LongSections sections={copy.sections} />
        <StepsBlock steps={copy.steps} labels={p.extra} />
        <PricingBlock pricing={copy.pricing} labels={p.extra} locale={lang} />

        <section className="svc-sec">
          <div className="wrap">
            <h2 className="svc-h2">{p.headings.preuve}</h2>
            {caseStudyProjectIndex !== null && copy.caseQuote !== null ? (
              (() => {
                const project = caseStudyProjects[caseStudyProjectIndex as number];
                // WR-02 (06-REVIEW.md): services.test.ts guarantees this join is
                // valid today, but that's a test-time guarantee only — guard
                // against a future projects.ts edit (entry removed/reordered)
                // shipping without the test suite catching it, which would
                // otherwise throw a client-side TypeError on `project.href`.
                if (!project) return null;
                return (
                  <div className="svc-case" data-reveal>
                    <BrowserShot
                      src={project.image}
                      alt={project.name}
                      host={project.host}
                      height={project.imageHeight}
                      sizes="(max-width: 900px) 100vw, 640px"
                    />
                    <div>
                      <p className="svc-case-q">
                        {copy.caseQuoteIsFact ? copy.caseQuote : `« ${copy.caseQuote} »`}
                      </p>
                      <div className="svc-case-src">
                        {project.href !== null ? (
                          <a href={project.href}>{p.caseLabel} — {project.name}, {project.year}</a>
                        ) : (
                          <>{p.caseLabel} — {project.name}, {project.year}</>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })()
            ) : (
              <div className="reassure-grid">
                {review && (
                  <figure className="svc-proof-card">
                    <blockquote>{review.text}</blockquote>
                    <figcaption>{review.author} · Google</figcaption>
                  </figure>
                )}
                {copy.signals.map((s, i) => (
                  <div className="reassure" data-reveal key={i}>
                    <h4>{s.t}</h4>
                    <p>{s.d}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        {lang === 'fr' && seoPage && <SeoCase />}
        <ProofProjectsBlock projects={proofProjects} labels={p.extra} />
        <AreasBlock areas={copy.areas} labels={p.extra} />
        <RelatedGuides heading={p.extra.guidesHeading} links={links} />

        {copy.crossLink !== null && (
          <div className="wrap">
            <a className="svc-crosslink" href={`/services/${copy.crossLink.slug}`}>{copy.crossLink.label}</a>
          </div>
        )}

        <section className="svc-sec">
          <div className="wrap">
            <div className="svc-split">
              <h2 className="svc-h2">{p.headings.faq}</h2>
              <div className="faq-list">
                {copy.faq.map((item, i) => (
                  <details className="faq-item" key={i} data-reveal data-reveal-delay={String(i % 3)}>
                    <summary className="faq-q">{item.q}</summary>
                    <p className="faq-a">{item.a}</p>
                  </details>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="svc-cta">
          <div className="wrap">
            <h2 className="svc-h2">
              {p.ctaHeading_l1} <em className="it">{p.ctaHeading_l2_it}</em>
            </h2>
            <p className="svc-body">{p.ctaSub}</p>
            <div className="svc-ctas">
              <Link href={ctaSecondaryHref} className="btn btn-primary">{cta.quote}</Link>
              <a href="tel:+33607184133" className="btn btn-ghost">{cta.call} : 06 07 18 41 33</a>
            </div>
          </div>
        </section>
        {leadPage && <ServiceCallBar page={leadPage} lang={lang} />}
      </main>
      <Footer />
    </>
  );
}
