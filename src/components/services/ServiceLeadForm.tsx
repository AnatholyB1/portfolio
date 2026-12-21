'use client';

import { useEffect, useRef, useState, type FormEvent } from 'react';
import Link from 'next/link';
import type { ServiceLeadPage } from '@/lib/contact-schema';
import type { Lang } from '@/lib/translations';
import { trackServiceLead } from '@/lib/ads/track';
import { SERVICE_LEAD_COPY } from './serviceLeadCopy';

type Status = 'idle' | 'sending' | 'sent' | 'error' | 'rateLimited';

// Formulaire court affiché directement sur la page (pas de redirection).
// Aucun identifiant publicitaire dans le corps : le serveur lit les cookies httpOnly.
// Intertitres français propres à chaque page : ils reprennent la recherche visée.
const HEADINGS_FR: Record<ServiceLeadPage, string> = {
  'site-vitrine': 'Demandez le devis de votre site internet',
  'seo-referencement': 'Parlons de votre référencement naturel',
  'consultant-seo-tours': 'Écrivez à votre consultant SEO',
};

export default function ServiceLeadForm({ page, lang }: { page: ServiceLeadPage; lang: Lang }) {
  const c = SERVICE_LEAD_COPY[lang];
  const [data, setData] = useState({ name: '', email: '', telephone: '', need: '', website: '' });
  const [status, setStatus] = useState<Status>('idle');
  const formRenderedAt = useRef<number>(0);

  useEffect(() => {
    formRenderedAt.current = Date.now();
  }, []);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setStatus('sending');
    try {
      const response = await fetch('/api/contact/service', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: data.name,
          email: data.email,
          telephone: data.telephone,
          need: data.need,
          page,
          website: data.website,
          formRenderedAt: formRenderedAt.current,
        }),
      });
      if (response.ok) {
        const body = (await response.json().catch(() => ({}))) as { eventId?: string };
        trackServiceLead(page, body.eventId);
        setStatus('sent');
      } else {
        setStatus(response.status === 429 ? 'rateLimited' : 'error');
      }
    } catch {
      setStatus('error');
    }
  };

  const message =
    status === 'sent' ? c.sent : status === 'error' ? c.error : status === 'rateLimited' ? c.rateLimited : '';

  return (
    <section className="svc-lead-form" id="demande" aria-labelledby="demande-title">
      <h2 id="demande-title" className="svc-lead-title">{lang === 'fr' ? HEADINGS_FR[page] : c.heading}</h2>
      <p className="svc-body">{c.sub}</p>
      <form className="form" onSubmit={handleSubmit}>
        <div className="field">
          <label htmlFor="svc-name">{c.name}</label>
          <input
            id="svc-name"
            type="text"
            autoComplete="name"
            maxLength={120}
            value={data.name}
            onChange={(e) => setData({ ...data, name: e.target.value })}
            required
          />
        </div>
        <div className="field">
          <label htmlFor="svc-email">{c.email}</label>
          <input
            id="svc-email"
            type="email"
            autoComplete="email"
            maxLength={254}
            value={data.email}
            onChange={(e) => setData({ ...data, email: e.target.value })}
            required
          />
        </div>
        <div className="field">
          <label htmlFor="svc-phone">{c.phone}</label>
          <input
            id="svc-phone"
            type="tel"
            autoComplete="tel"
            value={data.telephone}
            onChange={(e) => setData({ ...data, telephone: e.target.value })}
          />
        </div>
        <div className="field">
          <label htmlFor="svc-need">{c.need}</label>
          <textarea
            id="svc-need"
            maxLength={1000}
            value={data.need}
            onChange={(e) => setData({ ...data, need: e.target.value })}
            required
          />
        </div>
        <div aria-hidden="true" style={{ position: 'absolute', left: '-9999px', width: 1, height: 1, overflow: 'hidden' }}>
          <input
            type="text"
            name="website"
            tabIndex={-1}
            autoComplete="off"
            value={data.website}
            onChange={(e) => setData({ ...data, website: e.target.value })}
          />
        </div>
        <div className="form-foot">
          <span className="svc-lead-msg" role="status" aria-live="polite">{message}</span>
          <button type="submit" className="submit" disabled={status === 'sending' || status === 'sent'}>
            {status === 'sending' ? c.sending : c.submit}
          </button>
        </div>
      </form>
      <p className="svc-lead-note">
        {c.privacy} <Link href="/mentions-legales">{c.privacyLink}</Link>
      </p>
      <p className="svc-lead-note">
        <Link href="/simulateur">{c.simulator}</Link>
      </p>
    </section>
  );
}
