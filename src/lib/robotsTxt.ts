import { PRIVATE_PREFIXES, PRIVATE_SUBPATH_PREFIXES } from "@/lib/privateRoutes";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://sevalys.com";

// Tout le monde, y compris les crawlers d'IA (GPTBot, ClaudeBot, PerplexityBot,
// Google-Extended…) : on VEUT être référencé par les IA. Les zones privées (portail,
// admin, connexion, auth) sont exclues (D-15).
export const ROBOTS_DISALLOW = ["/api/", ...PRIVATE_PREFIXES, ...PRIVATE_SUBPATH_PREFIXES];

// Content Signals (contentsignals.org) : préférences d'usage du contenu par les IA.
// Recherche et réponses (ai-input) autorisées ; entraînement de modèles refusé.
export const CONTENT_SIGNAL = "ai-train=no, search=yes, ai-input=yes";

// robots.txt rendu à la main : l'API Metadata de Next ne sait pas émettre `Content-Signal`.
export function buildRobotsTxt(): string {
  return [
    "User-Agent: *",
    `Content-Signal: ${CONTENT_SIGNAL}`,
    "Allow: /",
    ...ROBOTS_DISALLOW.map((p) => `Disallow: ${p}`),
    "",
    `Host: ${SITE_URL}`,
    `Sitemap: ${SITE_URL}/sitemap.xml`,
    "",
  ].join("\n");
}
