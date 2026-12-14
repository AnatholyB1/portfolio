import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { SERVICE_LEAD_COPY } from './serviceLeadCopy'

const read = (f: string) => readFileSync(new URL(`./${f}`, import.meta.url), 'utf8')
const css = readFileSync(new URL('../../app/globals.css', import.meta.url), 'utf8')

const form = read('ServiceLeadForm.tsx')
const bar = read('ServiceCallBar.tsx')
const proof = read('ServiceGoogleProof.tsx')
const ctx = read('GoogleRatingContext.tsx')

describe('serviceLeadCopy', () => {
  it('a les memes cles en fr, en et th, sans prix ni adresse', () => {
    const keys = Object.keys(SERVICE_LEAD_COPY.fr).sort()
    for (const lang of ['en', 'th'] as const) {
      expect(Object.keys(SERVICE_LEAD_COPY[lang]).sort()).toEqual(keys)
    }
    const all = JSON.stringify(SERVICE_LEAD_COPY)
    expect(all).not.toMatch(/€|฿|\bprix\b|\btarifs?\b|\bprice\b/i)
    expect(all).not.toMatch(/Entraigues|Tours/i)
  })
})

describe('ServiceLeadForm', () => {
  it('poste vers /api/contact/service avec les champs attendus', () => {
    expect(form).toContain("'use client'")
    expect(form).toContain("fetch('/api/contact/service'")
    for (const f of ['page', 'telephone', 'need', 'website', 'formRenderedAt']) expect(form).toContain(f)
    expect(form).toContain('type="email"')
    expect(form).toContain('type="tel"')
    expect(form).toContain('autoComplete="tel"')
    expect(form).toContain('maxLength={1000}')
    expect(form).toContain('tabIndex={-1}')
    expect(form).toContain('aria-hidden="true"')
    expect(form).toContain('role="status"')
    expect(form).toContain('aria-live="polite"')
    expect(form).toContain('id="demande"')
    expect(form).toContain('/simulateur')
    expect(form).toContain('/mentions-legales')
  })
  it('mesure uniquement apres une reponse ok, une seule fois', () => {
    expect(form.match(/trackServiceLead\(/g)).toHaveLength(1)
    expect(form.indexOf('response.ok')).toBeLessThan(form.indexOf('trackServiceLead('))
    expect(form).not.toMatch(/gclid|gbraid|wbraid|attribution/i)
  })
  it('sans data-reveal', () => {
    expect(form).not.toContain('data-reveal')
  })
})

describe('ServiceCallBar', () => {
  it('lien tel, mesure du clic, spacer, sans data-reveal', () => {
    expect(bar).toContain("'use client'")
    expect(bar).toContain('href="tel:+33607184133"')
    expect(bar).toContain('trackCallClick(page)')
    expect(bar).toContain('svc-callbar-spacer')
    expect(bar).toContain('svc-callbar')
    expect(bar).not.toContain('data-reveal')
  })
})

describe('GoogleRatingContext et ServiceGoogleProof', () => {
  it('le contexte expose provider et hook avec repli statique', () => {
    expect(ctx).toContain('export function GoogleRatingProvider')
    expect(ctx).toContain('export function useGoogleRating')
    expect(ctx).toContain('GOOGLE_RATING_COUNT')
  })
  it('affiche 3 avis, la mention non verifies et le lien fiche, sans donnees structurees', () => {
    expect(proof).toContain('useGoogleRating')
    expect(proof).toContain('googleReviews.slice(0, 3)')
    expect(proof).toContain('GOOGLE_PROFILE_URL')
    expect(proof).toContain('rel="noopener noreferrer"')
    expect(proof).toContain('target="_blank"')
    expect(read('serviceLeadCopy.ts')).toContain('non vérifiés')
    for (const bad of ['application/ld+json', 'AggregateRating', '"Review"', 'itemProp', 'data-reveal', 'dangerouslySetInnerHTML']) {
      expect(proof).not.toContain(bad)
    }
    expect(proof).not.toMatch(/from '@\/lib\/googleRating'/)
  })
})

describe('CSS des blocs de landing', () => {
  it('barre fixe mobile avec safe area, masquee des 900px', () => {
    expect(css).toMatch(/\.svc-callbar\s*\{[^}]*position:\s*fixed[^}]*bottom:\s*0/)
    expect(css).toContain('safe-area-inset-bottom')
    expect(css).toMatch(/@media \(min-width: 900px\)\s*\{[^}]*\.svc-callbar[^}]*display:\s*none/)
    expect(css).toMatch(/\.svc-callbar-spacer/)
    expect(css).toMatch(/\.svc-lead\s*\{/)
  })
})
