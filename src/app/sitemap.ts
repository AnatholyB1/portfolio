import type { MetadataRoute } from "next";
import { services } from "@/data/services";
import { INTENT_PAGES } from "@/data/intentPages";
import { guides } from "@/data/guides";
import { getPublishedReviews } from "@/lib/reviews/publicReviews";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://sevalys.com";

// Revalidation ISR : /avis apparait apres la premiere publication sans redeploiement.
export const revalidate = 300;

// Meme regle que generateMetadata de /avis/page.tsx : sans avis publie la page est noindex.
// Echec sur : en cas d'erreur de lecture, /avis est exclu et le sitemap reste servi.
async function hasPublishedReviews(): Promise<boolean> {
  try {
    return (await getPublishedReviews(1, 0)).length > 0;
  } catch {
    return false;
  }
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const showReviews = await hasPublishedReviews();
  const now = new Date();
  const serviceEntries: MetadataRoute.Sitemap = services.map((s) => ({
    url: `${SITE_URL}/services/${s.slug}`,
    lastModified: now,
    changeFrequency: "monthly",
    priority: 0.8,
  }));
  const intentEntries: MetadataRoute.Sitemap = INTENT_PAGES.map((p) => ({
    url: `${SITE_URL}/services/${p.slug}`,
    lastModified: now,
    changeFrequency: "monthly",
    priority: 0.8,
  }));
  const guideEntries: MetadataRoute.Sitemap = guides.map((g) => ({
    url: `${SITE_URL}/guides/${g.slug}`,
    lastModified: new Date(g.dateModified),
    changeFrequency: "monthly",
    priority: 0.7,
  }));
  return [
    { url: `${SITE_URL}/`, lastModified: now, changeFrequency: "monthly", priority: 1 },
    { url: `${SITE_URL}/services`, lastModified: now, changeFrequency: "monthly", priority: 0.9 },
    ...serviceEntries,
    ...intentEntries,
    { url: `${SITE_URL}/guides`, lastModified: now, changeFrequency: "monthly", priority: 0.6 },
    ...guideEntries,
    { url: `${SITE_URL}/simulateur`, lastModified: now, changeFrequency: "monthly", priority: 0.8 },
    { url: `${SITE_URL}/mentions-legales`, lastModified: now, changeFrequency: "yearly", priority: 0.2 },
    ...(showReviews
      ? ([{ url: `${SITE_URL}/avis`, lastModified: now, changeFrequency: "weekly", priority: 0.5 }] as MetadataRoute.Sitemap)
      : []),
    { url: `${SITE_URL}/politique-des-avis`, lastModified: now, changeFrequency: "yearly", priority: 0.2 },
  ];
}
