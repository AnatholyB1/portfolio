// Maillage interne contextuel (français). Règles, vérifiées par maillage.test.ts :
// - une page cible = une recherche principale ; une ancre ne sert qu'une fois ;
// - les ancres d'une même cible varient (pas de répétition exacte du mot clé) ;
// - la page consultant porte « consultant », la page référencement porte « agence SEO ».
import type { ServicePageLink } from '@/lib/translations';

const s = (slug: string) => `/services/${slug}`;

export const EXTRA_LINKS: Record<string, ServicePageLink[]> = {
  'site-vitrine': [
    { label: 'Être suivi par un consultant en référencement', href: s('consultant-seo-tours'), description: 'Une fois le site en ligne, la même personne travaille sa visibilité.' },
    { label: 'Donner une identité à votre commerce', href: s('branding'), description: 'Logo et couleurs avant de dessiner les pages.' },
    { label: 'Faire entretenir le site après sa mise en ligne', href: s('maintenance'), description: 'Mises à jour et surveillance.' },
  ],
  branding: [
    { label: 'Faire vivre la marque sur les réseaux sociaux', href: s('community-management'), description: 'Des publications qui reprennent votre identité.' },
  ],
  'community-management': [
    { label: 'Poser d’abord votre logo et vos couleurs', href: s('branding'), description: 'La base de publications cohérentes.' },
    { label: 'Donner plus de portée à vos publications avec la publicité Meta', href: s('meta-ads'), description: 'Sur Facebook et Instagram.' },
  ],
  'meta-ads': [
    { label: 'Toucher ceux qui cherchent déjà sur Google', href: s('google-ads'), description: 'La publicité sur les recherches.' },
    { label: 'Animer vos pages entre deux campagnes', href: s('community-management'), description: 'Publications et réponses.' },
  ],
  'google-ads': [
    { label: 'Compléter avec des annonces Facebook et Instagram', href: s('meta-ads'), description: 'Pour vous faire connaître avant la recherche.' },
  ],
  maintenance: [
    { label: 'Ajouter une fonction à votre site : le projet sur mesure', href: s('projet-sur-mesure'), description: 'Réservation, boutique, espace client.' },
  ],
  'projet-sur-mesure': [
    { label: 'Prévoir le suivi technique de votre outil', href: s('maintenance'), description: 'Après la livraison.' },
    { label: 'Prendre les appels avec un agent vocal', href: s('agent-vocal-ia'), description: 'Pour les commandes et les questions répétées.' },
  ],
};
