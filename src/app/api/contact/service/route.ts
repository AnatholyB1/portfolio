import { NextResponse } from 'next/server';
import { Resend } from 'resend';
import { eventIdFor } from '@/lib/ads/events';
import { serviceLeadSchema } from '@/lib/contact-schema';
import { isBotRequest } from '@/lib/botid';
import { ingestLead } from '@/lib/leads/ingest';
import { getClientIp, hashIp } from '@/lib/leads/ipHash';
import { readAttribution } from '@/lib/leads/requestAttribution';
import { isSpamSubmission } from '@/lib/prospects-schema';
import { hashKey, hitThrottle } from '@/lib/throttle';

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// Formulaire court des pages de service : même flux que /api/contact
// (anti-spam, throttle partagé, attribution par cookies httpOnly, ingestLead,
// deux e-mails Resend) + renvoi de l'id d'évènement du journal pour la
// conversion navigateur. Aucun identifiant de clic n'est lu dans le corps.
export async function POST(request: Request) {
  const raw = await request.json().catch(() => null);

  if (!raw || typeof raw !== 'object') {
    return NextResponse.json({ error: 'invalid_payload' }, { status: 400 });
  }

  // Rejet silencieux (honeypot / trop rapide) avant throttle, validation et écriture.
  if (isSpamSubmission(raw)) {
    return NextResponse.json({ ok: true });
  }

  if (await isBotRequest()) {
    return NextResponse.json({ error: 'access_denied' }, { status: 403 });
  }

  const ip = getClientIp(request.headers);
  const allowed = await hitThrottle(hashKey('contact-ip', ip ?? 'unknown'), 600, 5);
  if (!allowed) {
    return NextResponse.json({ error: 'rate_limited' }, { status: 429 });
  }

  const parsed = serviceLeadSchema.safeParse(raw);
  if (!parsed.success) {
    return NextResponse.json({ error: 'invalid_payload' }, { status: 400 });
  }
  const { name, email, telephone, need, page } = parsed.data;

  // Attribution et consentement depuis les cookies httpOnly uniquement.
  const attribution = readAttribution(request.headers.get('cookie'));
  const ingest = await ingestLead({
    channel: 'contact',
    nom: name,
    email,
    telephone: telephone ?? null,
    payload: { projectType: `Service : ${page}`, message: need, page },
    consentRgpd: null,
    attribution,
    ipHash: hashIp(ip),
  });
  if (!ingest.ok) {
    console.error('[api/contact/service] ingest failed, continuing with e-mails');
  }
  const isReturn = ingest.ok && ingest.isReturn;

  const resend = new Resend(process.env.RESEND_API_KEY);

  const safeName = escapeHtml(name);
  const safePage = escapeHtml(page);
  const safePhone = telephone ? escapeHtml(telephone) : 'non renseigné';
  const safeNeed = escapeHtml(need).replace(/\n/g, '<br />');
  const sourceLine = escapeHtml(`${attribution.source.source} / ${attribution.source.medium}`);

  const [prospectResult, agencyResult] = await Promise.all([
    resend.emails.send({
      from: 'Sèvalys <contact@sevalys.com>',
      to: email,
      subject: 'On a bien reçu votre message',
      html: `
        <p>Bonjour ${safeName},</p>
        <p>Merci pour votre message. On l'a bien reçu.</p>
        <p>On répond sous 24h ouvrées.</p>
        <p>À très vite,<br />L'équipe Sèvalys</p>
      `,
    }),
    resend.emails.send({
      from: 'Sèvalys <contact@sevalys.com>',
      to: 'contact@sevalys.com',
      subject: isReturn ? `Lead revenu (page ${page})` : `Nouveau contact (page ${page})`,
      html: `
        <p><strong>Nom :</strong> ${safeName}</p>
        <p><strong>Email :</strong> ${escapeHtml(email)}</p>
        <p><strong>Téléphone :</strong> ${safePhone}</p>
        <p><strong>Page :</strong> ${safePage}</p>
        <p><strong>Besoin :</strong><br />${safeNeed}</p>
        <p><strong>Source :</strong> ${sourceLine}</p>
      `,
    }),
  ]);

  if (prospectResult.error || agencyResult.error) {
    console.error('[api/contact/service] Resend send failed');
    return NextResponse.json({ error: 'send_failed' }, { status: 502 });
  }

  if (ingest.ok) {
    return NextResponse.json({ ok: true, eventId: eventIdFor(ingest.leadId, 'lead_submitted') });
  }
  return NextResponse.json({ ok: true });
}
