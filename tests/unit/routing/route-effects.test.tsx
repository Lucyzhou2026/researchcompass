import React from 'react'
import { render, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'

describe('RouteEffects', () => {
  test('sets title, scrolls, and emits pageview', async () => {
    const scrollSpy = jest.spyOn(window, 'scrollTo').mockImplementation(() => {})

    const gtag = jest.fn()
    ;(globalThis as any).gtag = gtag
    const { RouteEffects } = await import('@/components/routing/RouteEffects')

    render(
      <MemoryRouter initialEntries={['/planning']}>
        <RouteEffects />
      </MemoryRouter>
    )

    await waitFor(() => expect(document.title).toMatch(/Planning/))
    expect(scrollSpy).toHaveBeenCalled()
    expect(gtag).toHaveBeenCalled()

    scrollSpy.mockRestore()
  })

  test('maps known routes to titles', async () => {
    ;(globalThis as any).gtag = undefined
    const { RouteEffects } = await import('@/components/routing/RouteEffects')

    const cases: Array<[string, RegExp]> = [
      ['/', /ResearchCompass$/],
      ['/planning', /Planning/],
      ['/analysis', /Analysis/],
      ['/learning', /Learning/],
      ['/projects/123', /Projects/],
      ['/settings', /Settings/],
      ['/login', /Login/],
      ['/register', /Register/],
      ['/something-else', /ResearchCompass$/],
    ]

    for (const [path, re] of cases) {
      const r = render(
        <MemoryRouter initialEntries={[path]}>
          <RouteEffects />
        </MemoryRouter>
      )
      await waitFor(() => expect(document.title).toMatch(re))
      r.unmount()
    }
  })

  test('dispatches pageview event when gtag is absent', async () => {
    ;(globalThis as any).gtag = undefined
    const handler = jest.fn()
    window.addEventListener('pageview', handler as any)

    const { RouteEffects } = await import('@/components/routing/RouteEffects')
    render(
      <MemoryRouter initialEntries={['/login']}>
        <RouteEffects />
      </MemoryRouter>
    )

    await waitFor(() => expect(document.title).toMatch(/Login/))
    expect(handler).toHaveBeenCalled()
    window.removeEventListener('pageview', handler as any)
  })
})
