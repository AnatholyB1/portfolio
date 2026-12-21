'use client';
// Page d'intention en français uniquement (décision propriétaire Q5).
// Metadata et JSON-LD vivent dans layout.tsx : ne pas les ajouter ici.

import { consultantSeoTours } from '@/data/intentPages';
import { getServiceBySlug } from '@/data/services';
import { translations } from '@/lib/translations';
import ServicePageView from '@/components/services/ServicePageView';

const { items: _items, ...labels } = translations.fr.services.pages;
void _items;

export default function ConsultantSeoToursPage() {
  return (
    <ServicePageView
      copy={consultantSeoTours}
      labels={labels}
      lang="fr"
      featureIcons={getServiceBySlug('seo-referencement')!.featureIcons}
      caseStudyProjectIndex={null}
      leadPage="consultant-seo-tours"
      slug="consultant-seo-tours"
    />
  );
}
