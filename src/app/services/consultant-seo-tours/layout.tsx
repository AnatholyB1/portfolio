import type { Metadata } from "next";
import { consultantSeoTours } from "@/data/intentPages";
import { translations } from "@/lib/translations";
import { getGoogleRating } from "@/lib/googleRating";
import { GoogleRatingProvider } from "@/components/services/GoogleRatingContext";
import { buildPageSeo } from "@/lib/pageSeo";
import {
  buildBreadcrumbJsonLd,
  buildFaqJsonLd,
  buildJsonLdScript,
  buildServiceJsonLd,
} from "@/lib/serviceJsonLd";

// Page d'intention « consultant SEO Tours » (phase 20, ADS2-09). Layout serveur :
// metadata (surcharge celle de /services) et JSON-LD dans le HTML rendu côté serveur.
// Aucun Review/AggregateRating : la note Google reste affichée sans données structurées.

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://sevalys.com";
const SLUG = "consultant-seo-tours";

export const metadata: Metadata = {
  ...buildPageSeo({
    title: consultantSeoTours.metaTitle,
    description: consultantSeoTours.metaDescription,
    path: `/services/${SLUG}`,
  }),
  robots: { index: true, follow: true },
};

export default async function ConsultantSeoToursLayout({ children }: { children: React.ReactNode }) {
  const { rating, count } = await getGoogleRating();
  const copy = consultantSeoTours;
  const labels = translations.fr.services.pages.extra;
  const pageUrl = `${SITE_URL}/services/${SLUG}`;
  const jsonLd = [
    buildServiceJsonLd(
      { name: copy.name, description: copy.metaDescription, areas: copy.areas, pricing: null },
      SLUG,
      SITE_URL
    ),
    buildFaqJsonLd(copy.faq, pageUrl),
    buildBreadcrumbJsonLd(
      [
        { name: labels.breadcrumbHome, path: "/" },
        { name: labels.breadcrumbServices, path: "/services" },
        { name: copy.name, path: `/services/${SLUG}` },
      ],
      SITE_URL
    ),
  ];

  return (
    <>
      {jsonLd.map((node, i) => (
        <script
          key={i}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: buildJsonLdScript(node) }}
        />
      ))}
      <GoogleRatingProvider value={{ rating, count }}>{children}</GoogleRatingProvider>
    </>
  );
}
