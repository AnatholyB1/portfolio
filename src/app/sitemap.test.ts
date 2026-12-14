import { beforeEach, describe, expect, it, vi } from 'vitest'
import sitemap from './sitemap'
import { ROBOTS_DISALLOW, CONTENT_SIGNAL, buildRobotsTxt } from '@/lib/robotsTxt'
import nextConfig from '../../next.config'
import { PRIVATE_PREFIXES, PRIVATE_SUBPATH_PREFIXES } from '@/lib/privateRoutes'
import { services } from '@/data/services'
import { guides } from '@/data/guides'
import { INTENT_PAGES } from '@/data/intentPages'

const base = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://sevalys.com'
const urls = async () => (await sitemap()).map((e) => e.url)

const getPublishedReviews = vi.fn()
vi.mock('@/lib/reviews/publicReviews', () => ({
  getPublishedReviews: (...a: unknown[]) => getPublishedReviews(...a),
}))

const expectedCount = 3 + services.length + INTENT_PAGES.length + 3 + 1 + guides.length

beforeEach(() => {
  getPublishedReviews.mockReset()
  getPublishedReviews.mockResolvedValue([{}])
})

describe('sitemap (SEO-01)', () => {
  it('lists every service page derived from services', async () => {
    const u = await urls()
    for (const s of services) {
      expect(u).toContain(`${base}/services/${s.slug}`)
    }
  })

  it('lists the intent pages (consultant SEO Tours)', async () => {
    expect(await urls()).toContain(`${base}/services/consultant-seo-tours`)
  })

  it('lists /simulateur', async () => {
    expect(await urls()).toContain(`${base}/simulateur`)
  })

  it('keeps the original indexable URLs', async () => {
    const u = await urls()
    for (const p of ['/', '/services', '/mentions-legales']) {
      expect(u).toContain(`${base}${p}`)
    }
  })

  it('has unique urls and the expected count', async () => {
    const u = await urls()
    expect(new Set(u).size).toBe(u.length)
    expect(u.length).toBe(expectedCount)
  })

  it('lists /guides and every guide', async () => {
    const u = await urls()
    expect(u).toContain(`${base}/guides`)
    for (const g of guides) expect(u).toContain(`${base}/guides/${g.slug}`)
  })

  it('does not list the noindex /calculateur-roi field tool', async () => {
    expect(await urls()).not.toContain(`${base}/calculateur-roi`)
  })

  it('does not list the noindex /demo pages', async () => {
    const u = await urls()
    expect(u).not.toContain(`${base}/demo`)
    expect(u).not.toContain(`${base}/demo/feuillette`)
  })

  it('lists /avis when at least one review is published', async () => {
    const u = await urls()
    expect(u).toContain(`${base}/avis`)
    expect(u).toContain(`${base}/politique-des-avis`)
    expect(getPublishedReviews).toHaveBeenCalledWith(1, 0)
  })

  it('omits /avis when no review is published', async () => {
    getPublishedReviews.mockResolvedValue([])
    const u = await urls()
    expect(u).not.toContain(`${base}/avis`)
    expect(u).toContain(`${base}/politique-des-avis`)
    expect(u.length).toBe(expectedCount - 1)
  })

  it('omits /avis but still serves the sitemap when reading reviews fails', async () => {
    getPublishedReviews.mockRejectedValue(new Error('boom'))
    const u = await urls()
    expect(u).not.toContain(`${base}/avis`)
    expect(u).toContain(`${base}/politique-des-avis`)
  })

  it('never lists a token subpath', async () => {
    for (const u of await urls()) {
      const path = new URL(u).pathname
      for (const p of PRIVATE_SUBPATH_PREFIXES) expect(path.startsWith(p)).toBe(false)
    }
  })

  it('excludes every private prefix (D-15)', async () => {
    for (const u of await urls()) {
      const path = new URL(u).pathname
      for (const p of PRIVATE_PREFIXES) {
        expect(path === p || path.startsWith(`${p}/`)).toBe(false)
      }
    }
  })
})

describe('robots and noindex headers (D-15)', () => {
  it('robots disallows /api/ and every private prefix', () => {
    const txt = buildRobotsTxt()
    const disallow = ROBOTS_DISALLOW as readonly string[]
    for (const p of disallow) expect(txt).toContain(`Disallow: ${p}\n`)
    expect(txt).toContain(`Content-Signal: ${CONTENT_SIGNAL}`)
    expect(txt).toContain('Sitemap: ')
    expect(disallow).toContain('/api/')
    for (const p of PRIVATE_PREFIXES) expect(disallow).toContain(p)
    expect(disallow).toContain('/avis/')
    expect(disallow).not.toContain('/avis')
  })

  it('next.config sends X-Robots-Tag noindex on every private prefix', async () => {
    const all = await nextConfig.headers!()
    // La règle globale /:path* ne porte que les en-têtes de sécurité (pas de noindex).
    const rules = all.filter((r) => r.source !== '/:path*')
    const sources = rules.map((r) => r.source)
    for (const s of [
      '/espace-client/:path*',
      '/espace-client',
      '/admin/:path*',
      '/admin',
      '/connexion',
      '/desinscription',
      '/auth/:path*',
      '/avis/:path+',
    ]) {
      expect(sources).toContain(s)
    }
    for (const r of rules) {
      expect(r.headers).toContainEqual({ key: 'X-Robots-Tag', value: 'noindex, nofollow' })
    }
    const global = all.find((r) => r.source === '/:path*')!
    const keys = global.headers.map((h) => h.key)
    for (const k of ['X-Content-Type-Options', 'X-Frame-Options', 'Referrer-Policy', 'Permissions-Policy', 'Content-Security-Policy-Report-Only']) {
      expect(keys).toContain(k)
    }
    for (const p of PRIVATE_PREFIXES) {
      expect(sources.some((s) => s === p || s.startsWith(`${p}/`))).toBe(true)
    }
  })
})
