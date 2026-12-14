// Pages d'intention hors catalogue de services (phase 20, ADS2-09).
// - Français uniquement, par décision propriétaire (Q5) : route statique, pas de traduction.
// - Ne fait PAS partie de `services` (les tests verrouillent 10 entrées) ni de la liste /services.
// - Chaque fait doit rester traçable vers un texte déjà publié (offre SEO & Référencement,
//   mentions légales, avis Google). Aucune offre d'audit, tarif journalier ou prix nouveau.
// - Aucune adresse : la domiciliation interdit toute adresse sur les pages publiques.
import type { ServicePageContent } from '@/lib/translations';

export const consultantSeoTours: ServicePageContent = {
  name: 'Consultant SEO à Tours',
  tagline: 'UN INTERLOCUTEUR UNIQUE',
  h1Lead: 'Consultant SEO à Tours ·',
  h1Benefit: 'une personne suit votre dossier, du premier appel au rapport',
  sub: "Vous parlez à Anatholy Bricon, du premier échange au rapport mensuel. Pas de chef de projet entre vous et le travail.",
  metaTitle: 'Consultant SEO à Tours : un seul interlocuteur',
  metaDescription:
    "Consultant SEO à Tours : Anatholy Bricon suit votre référencement lui-même. Search Console à votre nom, rapport mensuel, aucune position promise.",
  directAnswer:
    "Un consultant SEO à Tours, c'est une personne qui travaille votre référencement et vous répond directement. Chez Sèvalys, c'est Anatholy Bricon : il suit votre dossier du premier appel au rapport mensuel, sans promesse de position.",
  longIntro: [
    "Vous cherchez quelqu'un à qui parler, pas un service à joindre. Ici, la personne qui vous répond est celle qui retravaille vos pages et votre fiche Google.",
    "Les résultats demandent plusieurs mois et on vous le dit franchement dès le départ.",
  ],
  problems: [
    { n: 'A', title: 'Vous ne savez pas à qui parler', desc: "Plusieurs interlocuteurs, des réponses qui changent : vous ne savez plus qui fait quoi sur votre site." },
    { n: 'B', title: 'Vous ne voyez pas le travail', desc: "Le référencement reste flou : on vous dit que ça avance, sans rien que vous puissiez vérifier." },
    { n: 'C', title: 'Vous craignez les promesses', desc: "Certains garantissent la première place. Personne ne contrôle l'algorithme de Google." },
  ],
  features: [
    'Un seul interlocuteur, du premier appel au rapport',
    'Choix des recherches locales à viser',
    'Titres, textes et balises de 2 pages retravaillés',
    'Fiche Google Business Profile mise à jour',
    'Un lien de qualité par mois',
    'Search Console créée à votre nom',
    'Rapport mensuel de ce qui bouge',
  ],
  enjeux: [
    "Quand une seule personne connaît votre dossier, rien ne se perd entre deux interlocuteurs. Vous gagnez du temps à chaque échange.",
    "La fiche Google compte autant que le site. La même personne travaille les deux, pour qu'ils disent la même chose.",
  ],
  sections: [
    {
      h2: 'Une personne, un interlocuteur unique',
      paragraphs: [
        "Anatholy Bricon exploite la marque Sèvalys et suit lui-même chaque dossier. Vous l'appelez, il répond. Il travaille vos pages, votre fiche Google et vous envoie le rapport.",
        "Ce n'est pas une équipe de dix personnes : c'est un choix, pour que vous sachiez toujours à qui vous parlez.",
      ],
    },
    {
      h2: 'Comment il travaille avec vous',
      paragraphs: ['Quatre habitudes, sans jargon.'],
      list: [
        "La Search Console est créée à votre nom : vous voyez vous-même les clics et les affichages.",
        'Un rapport court chaque mois : ce qui a bougé, ce qui a été fait, ce qui vient ensuite.',
        "2 pages retravaillées, votre fiche Google mise à jour et 1 lien de qualité par mois.",
        'Vos pages et vos accès restent à vous, même si vous partez.',
      ],
    },
    {
      h2: 'Pour qui, et pour qui ce n\'est pas adapté',
      paragraphs: [
        "Pour un artisan, un commerçant ou un restaurant de Tours et des alentours qui veut être trouvé sur « métier + ville » et préfère parler à une seule personne.",
        "Ce n'est pas adapté à une boutique en ligne de 500 produits, ni à un marché national très disputé.",
      ],
    },
    {
      h2: "Ce qu'il ne promet pas",
      paragraphs: [
        "Aucune position n'est garantie, et méfiez-vous de qui la promet. Les premiers signes se voient souvent après 3 à 6 mois, parfois plus, selon la concurrence locale.",
        "Ce qui est garanti, c'est le travail décrit ici et un suivi que vous pouvez vérifier vous-même.",
      ],
    },
    {
      h2: 'Engagement de 3 mois minimum',
      paragraphs: [
        "Trois mois, c'est le temps de voir les premiers signes. Ensuite, le suivi se reconduit chaque mois et vous arrêtez avec un mois de préavis.",
        "Le suivi démarre dès 300 € par mois pour 2 pages (TVA non applicable, art. 293 B du CGI).",
      ],
    },
    {
      h2: 'Consultant ou agence SEO : la différence',
      paragraphs: [
        "Le contenu de l'offre est le même, le détail se trouve sur la page de notre agence SEO à Tours. La différence est dans la relation : ici, une personne vous suit de bout en bout.",
      ],
      link: { label: 'Voir notre agence SEO à Tours', href: '/services/seo-referencement' },
    },
  ],
  areas: ['Tours', 'Saint-Avertin', 'Joué-lès-Tours', 'Saint-Cyr-sur-Loire', 'La Riche', 'Chambray-lès-Tours', 'Indre-et-Loire'],
  internalLinks: [
    { label: 'Notre agence SEO à Tours', href: '/services/seo-referencement', description: "Le détail de l'offre et ce qu'elle contient." },
    { label: 'Comprendre le SEO local à Tours', href: '/guides/seo-local', description: 'Le principe, expliqué simplement.' },
    { label: 'Faire le diagnostic de votre visibilité', href: '/simulateur', description: 'Quelques questions pour savoir par où commencer.' },
  ],
  crossLink: { label: 'Agence SEO à Tours', slug: 'seo-referencement' },
  caseQuote: null,
  signals: [
    { t: 'Aucune promesse de position', d: "On décrit le travail fait et ce qui est mesuré. La place dans Google reste hors de notre contrôle." },
    { t: 'Comptes à votre nom', d: 'La Search Console et la fiche Google restent rattachées à votre compte, même si vous partez.' },
    { t: 'Une seule personne', d: "Anatholy Bricon suit votre dossier du premier appel au rapport mensuel." },
  ],
  faq: [
    { q: 'Que fait un consultant SEO à Tours ?', a: "Il travaille votre référencement : choix des recherches locales, retouche de vos pages principales, mise à jour de votre fiche Google, suivi des résultats. Ici, c'est la même personne qui fait le travail et qui vous répond." },
    { q: 'Qui travaille sur mon dossier ?', a: "Anatholy Bricon, qui exploite la marque Sèvalys. Il n'y a pas de chef de projet entre vous et lui : vous l'appelez directement." },
    { q: "Quelle différence avec une agence SEO ?", a: "Le travail est le même. Avec un consultant, vous avez un seul interlocuteur du début à la fin, au lieu d'une équipe où chacun voit un morceau du dossier." },
    { q: 'Pouvez-vous me garantir la première place ?', a: "Non, et méfiez-vous de qui le fait. Les résultats dépendent d'un algorithme que personne ne contrôle. Les premiers signes se mesurent souvent après 3 à 6 mois." },
    { q: "Comment vérifier que le travail est fait ?", a: "La Search Console est créée à votre nom : vous voyez les clics, les affichages et la position moyenne. Un rapport mensuel vous détaille ce qui a été fait." },
    { q: 'Que se passe-t-il si je veux arrêter ?', a: "L'engagement est de 3 mois, puis mensuel avec un mois de préavis. Vos pages et vos accès restent à vous." },
  ],
};

export const INTENT_PAGES = [
  { slug: 'consultant-seo-tours', copy: consultantSeoTours },
] as const;
