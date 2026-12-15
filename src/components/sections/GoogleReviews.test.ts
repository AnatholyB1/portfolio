import { readFileSync } from 'node:fs'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { googleReviews, GOOGLE_RATING, GOOGLE_RATING_COUNT } from '@/data/googleReviews'
import { GoogleReviewsView } from './GoogleReviews'

const pageSrc = readFileSync(new URL('../../app/page.tsx', import.meta.url), 'utf8')
const html = renderToStaticMarkup(
  createElement(GoogleReviewsView, { reviews: googleReviews, rating: GOOGLE_RATING, count: GOOGLE_RATING_COUNT }),
)

describe('GoogleReviews (avis Google sur l\'accueil)', () => {
  it('affiche les 5 avis, leur auteur et la note moyenne', () => {
    expect(googleReviews).toHaveLength(5)
    expect(GOOGLE_RATING_COUNT).toBeGreaterThanOrEqual(googleReviews.length)
    expect(html).toContain(`${GOOGLE_RATING_COUNT}\u00a0avis`)
    for (const r of googleReviews) {
      expect(html).toContain(r.author)
      expect(html).toContain(r.text.slice(0, 30))
    }
    expect(html).toContain('5,0')
  })

  it('dit que ce sont des avis Google non vérifiés et renvoie vers la fiche Google', () => {
    expect(html).toContain('non vérifiés par Sèvalys')
    expect(html).toContain('https://www.google.com/search?q=Sevalys+Saint-Avertin+avis')
    expect(html).toContain('rel="noopener noreferrer"')
  })

  it('n\'émet aucune donnée structurée (avis auto-publiés non éligibles)', () => {
    expect(html).not.toContain('application/ld+json')
    expect(html).not.toMatch(/AggregateRating|itemprop/i)
  })

  it('disparaît s\'il n\'y a aucun avis', () => {
    expect(renderToStaticMarkup(createElement(GoogleReviewsView, { reviews: [], rating: 5, count: 0 }))).toBe('')
  })

  it('est monté sur l\'accueil, après les avis vérifiés', () => {
    expect(pageSrc).toContain("import GoogleReviews from '@/components/sections/GoogleReviews'")
    expect(pageSrc.indexOf('<AvisExcerpt />')).toBeLessThan(pageSrc.indexOf('<GoogleReviews />'))
  })
})
