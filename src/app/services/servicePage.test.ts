import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'

const read = (p: string) => readFileSync(p, 'utf8')
const view = read('src/components/services/ServicePageView.tsx')
const page = read('src/app/services/[slug]/page.tsx')
const layout = read('src/app/services/[slug]/layout.tsx')
const providers = read('src/components/ui/ClientProviders.tsx')

describe('ServicePageView', () => {
  it('ne cache pas la reponse du hero derriere data-reveal (LCP)', () => {
    const line = view.split('\n').find((l) => l.includes('svc-answer'))
    expect(line).toBeDefined()
    expect(line).not.toMatch(/data-reveal/)
  })

  it('rend formulaire, preuve Google et barre Appeler seulement avec leadPage', () => {
    expect(view).toMatch(/\{leadPage && \(\s*<section>[\s\S]*<ServiceLeadForm[\s\S]*<ServiceGoogleProof/)
    expect(view).toMatch(/\{leadPage && <ServiceCallBar/)
  })

  it('pointe les CTA secondaires vers #demande et garde le simulateur', () => {
    expect(view).toContain("const ctaSecondaryHref = leadPage ? '#demande' : '/#contact'")
    expect(view.match(/href=\{ctaSecondaryHref\}/g)).toHaveLength(2)
    expect(view).toContain('href="/simulateur"')
  })
})

describe('/services/[slug]', () => {
  it('page mince qui rend ServicePageView avec leadPage restreint aux 2 services', () => {
    expect(page.match(/<ServicePageView/g)).toHaveLength(1)
    expect(page).toContain("['seo-referencement', 'site-vitrine']")
    expect(page).toContain('SERVICE_LEAD_PAGES')
  })

  it('layout alimente la note Google cote serveur sans donnees structurees d\'avis', () => {
    expect(layout.match(/getGoogleRating\(/g)).toHaveLength(1)
    expect(layout).toContain('<GoogleRatingProvider')
    expect(layout).not.toMatch(/AggregateRating|"Review"|'Review'/)
  })
})

describe('ClientProviders', () => {
  it('pas de CinemaIntro sur /services/* mais le consentement reste ouvert', () => {
    expect(providers).toContain("'/services/'")
    expect(providers).toMatch(/markIntroDone\(\)/)
    expect(providers).toMatch(/noIntro/)
    expect(providers).toMatch(/!noIntro && <CinemaIntro/)
    expect(providers).toMatch(/<CustomCursor \/>/)
  })
})
