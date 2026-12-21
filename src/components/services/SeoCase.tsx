import BrowserShot from '@/components/ui/BrowserShot';
import { projects } from '@/data/projects';

// Cas réel, relevé à la main le 21/12/2026 (Google et Google Maps, « restaurant krabi »).
// Le classement bouge : garder la date avec le chiffre.
export default function SeoCase() {
  const gecko = projects.find((p) => p.name === 'Gecko Cabane');
  if (!gecko) return null;
  return (
    <section className="svc-sec" aria-labelledby="svc-seocase-h">
      <div className="wrap">
        <h2 className="svc-h2" id="svc-seocase-h">Un classement que vous pouvez vérifier</h2>
        <div className="svc-case">
          <BrowserShot src={gecko.image} alt={gecko.name} host={gecko.host} height={gecko.imageHeight} sizes="(max-width: 900px) 100vw, 640px" />
          <div>
            <p className="svc-case-q">Gecko Cabane, restaurant à Krabi : dans les 3 premiers résultats locaux de Google pour « restaurant krabi ».</p>
            <p className="svc-note">Site conçu par Sèvalys. Relevé le 21 décembre 2026, hors annonces. Un classement varie selon le lieu et dans le temps, il n’est jamais garanti.</p>
          </div>
        </div>
      </div>
    </section>
  );
}
