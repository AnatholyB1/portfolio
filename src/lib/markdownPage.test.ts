import { describe, expect, it } from 'vitest'
import { guides } from '@/data/guides'
import nextConfig from '../../next.config'
import { estimateTokens, guideToMarkdown } from './markdownPage'

describe('agent-ready (Markdown, Link)', () => {
  it('renders every guide as Markdown with title, FAQ and absolute links', () => {
    for (const g of guides) {
      const md = guideToMarkdown(g)
      expect(md.startsWith(`# ${g.h1}`)).toBe(true)
      expect(md).toContain('## Questions fréquentes')
      expect(md).not.toMatch(/\]\(\/[^)]*\)/)
      expect(estimateTokens(md)).toBeGreaterThan(100)
    }
  })

  it('rewrites Accept: text/markdown on / and /guides/:slug only', async () => {
    const rw = await nextConfig.rewrites!()
    const rules = (Array.isArray(rw) ? rw : rw.beforeFiles) ?? []
    expect(rules.map((r) => r.source)).toEqual(['/', '/guides/:slug'])
    for (const r of rules) {
      expect(r.has).toEqual([{ type: 'header', key: 'accept', value: '(.*)text/markdown(.*)' }])
      expect(r.destination.startsWith('/api/markdown')).toBe(true)
    }
  })

  it('sends a Link header (llms.txt, sitemap) on every page', async () => {
    const all = await nextConfig.headers!()
    const global = all.find((r) => r.source === '/:path*')!
    const link = global.headers.find((h) => h.key === 'Link')!
    expect(link.value).toContain('</llms.txt>')
    expect(link.value).toContain('</sitemap.xml>')
  })
})
