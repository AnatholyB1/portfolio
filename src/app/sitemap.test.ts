import { describe, expect, it } from 'vitest'
import sitemap from './sitemap'
import { ROBOTS_DISALLOW, CONTENT_SIGNAL, buildRobotsTxt } from '@/lib/robotsTxt'
import nextConfig from '../../next.config'
import { PRIVATE_PREFIXES, PRIVATE_SUBPATH_PREFIXES } from '@/lib/privateRoutes'
import { services } from '@/data/services'
import { guides } from '@/data/guides'

const base = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://sevalys.com'
const urls = () => sitemap().map((e) => e.url)

describe('sitemap (SEO-01)', () => {
  it('lists every service page derived from services', () => {
    for (const s of services) {
      expect(urls()).toContain(`${base}/services/${s.slug}`)
    }
  })

  it('lists /simulateur', () => {
    expect(urls()).toContain(`${base}/simulateur`)
  })

  it('keeps the original indexable URLs', () => {
    for (const p of ['/', '/services', '/mentions-legales']) {
      expect(urls()).toContain(`${base}${p}`)
    }
  })

  it('has unique urls and the expected count', () => {
    const u = urls()
    expect(new Set(u).size).toBe(u.length)
    expect(u.length).toBe(3 + services.length + 3 + 1 + guides.length)
  })

  it('lists /guides and every guide', () => {
    expect(urls()).toContain(`${base}/guides`)
    for (const g of guides) expect(urls()).toContain(`${base}/guides/${g.slug}`)
  })

  it('does not list the noindex /calculateur-roi field tool', () => {
    expect(urls()).not.toContain(`${base}/calculateur-roi`)
  })

  it('does not list the noindex /demo pages', () => {
    expect(urls()).not.toContain(`${base}/demo`)
    expect(urls()).not.toContain(`${base}/demo/feuillette`)
  })

  it('lists /avis and /politique-des-avis', () => {
    expect(urls()).toContain(`${base}/avis`)
    expect(urls()).toContain(`${base}/politique-des-avis`)
  })

  it('never lists a token subpath', () => {
    for (const u of urls()) {
      const path = new URL(u).pathname
      for (const p of PRIVATE_SUBPATH_PREFIXES) expect(path.startsWith(p)).toBe(false)
    }
  })

  it('excludes every private prefix (D-15)', () => {
    for (const u of urls()) {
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
