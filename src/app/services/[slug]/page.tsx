'use client';
// page.tsx must be 'use client' because useReveals() calls IntersectionObserver (browser API)
// Metadata + FAQPage JSON-LD live in src/app/services/[slug]/layout.tsx — do NOT add them here

import { use } from 'react';
import { useLanguage } from '@/context/LanguageContext';
import { getServiceBySlug } from '@/data/services';
import { SERVICE_LEAD_PAGES } from '@/lib/contact-schema';
import type { ServiceLeadPage } from '@/lib/contact-schema';
import ServicePageView from '@/components/services/ServicePageView';

// Pages Google Ads portées par un vrai service (la page consultant a sa propre route).
const SERVICE_SLUG_LEAD_PAGES: readonly string[] = ['seo-referencement', 'site-vitrine'];

export default function ServiceSlugPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = use(params);
  const { t, lang } = useLanguage();
  const svc = getServiceBySlug(slug);
  if (!svc) return null; // layout.tsx already called notFound() for real 404s
  const { items, ...labels } = t.services.pages;
  const leadPage = (SERVICE_LEAD_PAGES as readonly string[]).includes(slug) &&
    SERVICE_SLUG_LEAD_PAGES.includes(slug)
    ? (slug as ServiceLeadPage)
    : undefined;

  return (
    <ServicePageView
      copy={items[svc.index]}
      labels={labels}
      lang={lang}
      featureIcons={svc.featureIcons}
      caseStudyProjectIndex={svc.caseStudyProjectIndex}
      leadPage={leadPage}
      slug={slug}
    />
  );
}
