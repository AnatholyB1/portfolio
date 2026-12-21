import type { Metadata } from 'next'
import { buildPageSeo } from '@/lib/pageSeo';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';

export const metadata: Metadata = {
  ...buildPageSeo({
    title: 'Mentions légales',
    description: 'Mentions légales de Sèvalys, agence digitale basée à Tours (éditeur, hébergement, données personnelles, cookies).',
    path: '/mentions-legales',
  }),
  robots: { index: true, follow: true },
};

const Section = ({ title, id, children }: { title: string; id?: string; children: React.ReactNode }) => (
  <div className="mb-10 scroll-mt-28" id={id}>
    <h2 className="text-xl font-bold text-[var(--ink)] mb-4 pb-2 border-b border-[var(--line)]">
      {title}
    </h2>
    <div className="text-[var(--ink-dim)] leading-relaxed space-y-2 text-sm">
      {children}
    </div>
  </div>
);

export default function MentionsLegalesPage() {
  return (
    <>
      <Navbar />
      <main id="main-content" className="min-h-screen bg-[var(--bg)] pt-32 pb-20 px-4">
        <div className="max-w-3xl mx-auto">
          {/* Header */}
          <div className="mb-12 text-center">
            <p className="text-xs font-mono tracking-[0.3em] text-[var(--acid)]/70 uppercase mb-3">
              {'// INFORMATIONS LÉGALES'}
            </p>
            <h1 className="text-4xl font-bold text-[var(--ink)]">
              Mentions Légales
            </h1>
            <p className="text-[var(--ink-faint)] text-sm mt-3">
              Conformément à la loi n°&nbsp;2004‑575 du 21 juin 2004 pour la confiance dans l&apos;économie numérique (LCEN)
            </p>
          </div>

          {/* 1 – Éditeur du site */}
          <Section title="1. Éditeur du site">
            <p><span className="text-[var(--ink)] font-medium">Nom&nbsp;:</span> Sèvalys</p>
            <p><span className="text-[var(--ink)] font-medium">Qualité&nbsp;:</span> Agence digitale — marque exploitée par Anatholy Bricon</p>
            <p><span className="text-[var(--ink)] font-medium">Adresse&nbsp;:</span> 6 rue d&apos;Entraigues, 37000 Tours, France</p>
            <p>
              <span className="text-[var(--ink)] font-medium">Contact&nbsp;:</span>{' '}
              <a
                href="mailto:contact@sevalys.com"
                className="text-[var(--acid)] hover:text-[var(--acid)]/80 underline underline-offset-2 transition-colors"
              >
                contact@sevalys.com
              </a>
            </p>
            <p><span className="text-[var(--ink)] font-medium">Directeur de la publication&nbsp;:</span> Anatholy Bricon</p>
          </Section>

          {/* 2 – Hébergement */}
          <Section title="2. Hébergement">
            <p>Le présent site est hébergé par&nbsp;:</p>
            <p className="mt-2">
              <span className="text-[var(--ink)] font-medium">Vercel Inc.</span><br />
              340 Pine Street, Suite 701<br />
              San Francisco, California 94104<br />
              États-Unis<br />
              <a
                href="https://vercel.com"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[var(--acid)] hover:text-[var(--acid)]/80 underline underline-offset-2 transition-colors"
              >
                https://vercel.com
              </a>
            </p>
          </Section>

          {/* 3 – Propriété intellectuelle */}
          <Section title="3. Propriété intellectuelle">
            <p>
              L&apos;ensemble des éléments constituant ce site (textes, images, graphismes, code source, animations, logotypes) sont la propriété exclusive de Sèvalys, sauf mention contraire explicite.
            </p>
            <p>
              Toute reproduction, représentation, modification, publication ou adaptation de tout ou partie des éléments du site, quel que soit le moyen ou le procédé utilisé, est interdite sans autorisation écrite préalable.
            </p>
            <p>
              Toute exploitation non autorisée du site ou de son contenu serait susceptible d&apos;engager la responsabilité civile et pénale de son auteur, conformément aux dispositions des articles L.335-2 et suivants du Code de la propriété intellectuelle.
            </p>
          </Section>

          {/* 4 – Données personnelles */}
          <Section title="4. Protection des données personnelles (RGPD)">
            <p>
              Conformément au Règlement Général sur la Protection des Données (RGPD — Règlement EU 2016/679) et à la loi n°&nbsp;78-17 du 6 janvier 1978 modifiée (loi Informatique et Libertés), vous disposez des droits suivants concernant les données collectées via ce site&nbsp;:
            </p>
            <ul className="list-disc list-inside space-y-1 mt-2 ml-2">
              <li>Droit d&apos;accès à vos données personnelles</li>
              <li>Droit de rectification et d&apos;effacement</li>
              <li>Droit à la limitation du traitement</li>
              <li>Droit d&apos;opposition au traitement</li>
              <li>Droit à la portabilité de vos données</li>
            </ul>
            <p className="mt-2">
              <span className="text-[var(--ink)] font-medium">Données collectées&nbsp;:</span> Le formulaire de contact collecte uniquement votre nom, votre adresse e-mail et le contenu de votre message, dans le seul but de répondre à votre demande. Ces données ne sont ni cédées ni vendues à des tiers.
            </p>
            <p>
              <span className="text-[var(--ink)] font-medium">Durée de conservation&nbsp;:</span> Les données sont conservées le temps nécessaire au traitement de votre demande, et au maximum 3 ans à compter du dernier contact.
            </p>
            <p>
              Pour exercer vos droits ou pour toute question relative au traitement de vos données, vous pouvez contacter&nbsp;:{' '}
              <a
                href="mailto:contact@sevalys.com"
                className="text-[var(--acid)] hover:text-[var(--acid)]/80 underline underline-offset-2 transition-colors"
              >
                contact@sevalys.com
              </a>
            </p>
            <p>
              En cas de litige non résolu, vous pouvez introduire une réclamation auprès de la{' '}
              <a
                href="https://www.cnil.fr"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[var(--acid)] hover:text-[var(--acid)]/80 underline underline-offset-2 transition-colors"
              >
                CNIL
              </a>{' '}
              (Commission Nationale de l&apos;Informatique et des Libertés).
            </p>
          </Section>

          {/* 5 – Cookies */}
          <Section title="5. Cookies" id="cookies">
            <p>
              Ce site ne revend aucune donnée et ne fait pas de reciblage publicitaire.
            </p>
            <p>
              Des cookies techniques strictement nécessaires au bon fonctionnement du site (comme la préférence de langue) peuvent être utilisés. Ces derniers ne nécessitent pas de consentement préalable conformément à l&apos;article 82 de la loi Informatique et Libertés.
            </p>
            <p>
              <span className="text-[var(--ink)] font-medium">Bandeau et choix&nbsp;:</span> à votre première visite, un bandeau vous propose d&apos;accepter ou de refuser la mesure d&apos;audience et le suivi de l&apos;origine des visites. Votre choix est enregistré (date, choix, version du texte, langue, identifiant anonyme et empreinte chiffrée de votre adresse IP) afin de pouvoir en justifier. Vous pouvez le modifier à tout moment via le lien « Gérer les cookies » en pied de page.
            </p>
            <p>
              <span className="text-[var(--ink)] font-medium">Mesure d&apos;audience&nbsp;:</span> le site utilise PostHog (pages vues, provenance du trafic, interactions). Avant votre choix et en cas de refus, PostHog fonctionne sans cookie ni stockage local et sans collecte de votre adresse IP. Après acceptation, il utilise des cookies et un stockage local propres au site pour une durée maximale de 13 mois. Le signal « Do Not Track » de votre navigateur est respecté. Aucune revente de données.
            </p>
            <p>
              <span className="text-[var(--ink)] font-medium">Cookies déposés par Sèvalys&nbsp;:</span>
            </p>
            <ul className="list-disc pl-6 space-y-1">
              <li>sv_consent&nbsp;: mémorise votre choix (13 mois).</li>
              <li>sv_attr_ft et sv_attr_lt&nbsp;: origine de votre visite (paramètres de campagne et site référent), 30 jours. Ils sont actuellement déposés dès l&apos;arrivée sur le site, avant votre choix.</li>
            </ul>
            <p>
              Les identifiants publicitaires de clic (gclid, gbraid, wbraid, fbclid, ttclid) ne sont conservés qu&apos;après votre acceptation&nbsp;; un refus les supprime des cookies existants.
            </p>
            <p>
              <span className="text-[var(--ink)] font-medium">Mesure des annonces Google&nbsp;:</span> uniquement après votre acceptation, la balise Google Ads (gtag.js, Google Ireland Ltd / Google LLC) peut être chargée pour compter les contacts qui font suite à un clic sur nos annonces Google. Elle dépose des cookies _gcl_* (90 jours au plus). Avant votre choix ou après un refus, elle n&apos;est pas chargée. Les signaux du mode consentement de Google sont utilisés.
            </p>
            <p>
              <span className="text-[var(--ink)] font-medium">Import de conversions&nbsp;:</span> lorsqu&apos;un visiteur arrivé depuis une annonce Google nous contacte, l&apos;identifiant de clic de l&apos;annonce (gclid, gbraid ou wbraid) conservé avec sa demande peut être transmis à Google, avec le type de conversion, la date et, pour un devis signé, son montant, afin de mesurer l&apos;efficacité de nos annonces&nbsp;; aucun nom, e-mail ni numéro de téléphone n&apos;est transmis.
            </p>
          </Section>

          {/* 6 – Liens hypertextes */}
          <Section title="6. Liens hypertextes">
            <p>
              Le site peut contenir des liens vers des sites internet tiers. Sèvalys n&apos;exerce aucun contrôle sur ces sites et décline toute responsabilité quant à leur contenu ou leur politique de confidentialité.
            </p>
            <p>
              La création de liens hypertextes vers ce site est autorisée sous réserve de ne pas nuire à l&apos;image du site ou de son éditeur, et sous réserve que le lien ne soit pas présenté dans un cadre (framing).
            </p>
          </Section>

          {/* 7 – Limitation de responsabilité */}
          <Section title="7. Limitation de responsabilité">
            <p>
              Sèvalys s&apos;efforce d&apos;assurer l&apos;exactitude et la mise à jour des informations diffusées sur ce site. Toutefois, elle ne peut garantir l&apos;exactitude, la précision ou l&apos;exhaustivité des informations mises à disposition.
            </p>
            <p>
              L&apos;éditeur ne saurait être tenu responsable des dommages directs ou indirects résultant de l&apos;utilisation de ce site ou de l&apos;impossibilité d&apos;y accéder.
            </p>
          </Section>

          {/* 8 – Droit applicable */}
          <Section title="8. Droit applicable et tribunaux compétents">
            <p>
              Le présent site et ses mentions légales sont soumis au droit français. En cas de litige, et à défaut de résolution amiable, les tribunaux compétents du ressort de Tours (Indre-et-Loire) seront seuls compétents.
            </p>
          </Section>

          <p className="text-center text-[var(--ink-faint)] text-xs font-mono mt-10">
            Dernière mise à jour&nbsp;: juillet 2026
          </p>
        </div>
      </main>
      <Footer />
    </>
  );
}
