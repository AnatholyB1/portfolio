import { describe, expect, it, vi } from 'vitest'
import { getGoogleRating } from './googleRating'

const ok = (body: unknown) => vi.fn(async () => ({ ok: true, json: async () => body }) as Response)

describe('getGoogleRating', () => {
  it('sans clé : valeurs statiques, aucun appel réseau', async () => {
    const f = vi.fn()
    const r = await getGoogleRating({}, f as never)
    expect(r.live).toBe(false)
    expect(f).not.toHaveBeenCalled()
  })

  it('avec place id : lit rating et userRatingCount (cache 24 h, clé en en-tête)', async () => {
    const f = ok({ rating: 4.8, userRatingCount: 12 })
    const r = await getGoogleRating({ key: 'k', placeId: 'ChIJabc' }, f as never)
    expect(r).toEqual({ rating: 4.8, count: 12, live: true })
    const [url, init] = f.mock.calls[0] as unknown as [string, { headers: Record<string, string>; next: { revalidate: number } }]
    expect(url).toContain('/v1/places/ChIJabc')
    expect(url).not.toContain('key=')
    expect(init.headers['X-Goog-Api-Key']).toBe('k')
    expect(init.next.revalidate).toBe(86400)
  })

  it('sans place id : recherche par texte et ne retient que la fiche à la bonne adresse', async () => {
    const f = ok({
      places: [
        { rating: 3.9, userRatingCount: 680, formattedAddress: '25 Rue Albert Einstein, 37000 Tours' },
        { rating: 5, userRatingCount: 5, formattedAddress: '71 Rue de Grand Cour, 37550 Saint-Avertin' },
      ],
    })
    expect(await getGoogleRating({ key: 'k' }, f as never)).toEqual({ rating: 5, count: 5, live: true })
  })

  it('repli statique : erreur HTTP, réseau, homonyme seul ou valeurs incohérentes', async () => {
    expect((await getGoogleRating({ key: 'k', placeId: 'x' }, vi.fn(async () => ({ ok: false }) as Response) as never)).live).toBe(false)
    expect((await getGoogleRating({ key: 'k', placeId: 'x' }, vi.fn(async () => { throw new Error('net') }) as never)).live).toBe(false)
    const homonyme = ok({ places: [{ rating: 3.9, userRatingCount: 680, formattedAddress: '25 Rue Albert Einstein, Tours' }] })
    expect((await getGoogleRating({ key: 'k' }, homonyme as never)).live).toBe(false)
    expect((await getGoogleRating({ key: 'k', placeId: 'x' }, ok({ rating: 9, userRatingCount: 2 }) as never)).live).toBe(false)
  })
})
