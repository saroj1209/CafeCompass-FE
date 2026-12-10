import '@testing-library/jest-dom/vitest'
import { afterEach, vi } from 'vitest'
import { cleanup } from '@testing-library/react'
import { cafes } from '../../server/cafes.js'
import { detailFor } from '../../server/details.js'

globalThis.ResizeObserver = class { constructor(cb) { this.cb = cb } observe(el) { this.cb([{ contentRect: { width: 800, height: 500 }, target: el }]) } disconnect() {} }
window.scrollTo = () => {}
Element.prototype.scrollIntoView = () => {}

// Stand-in for the Express API so the whole UI can be tested without a server.
globalThis.fetch = vi.fn(async (url) => {
  const u = new URL(url, 'http://test')
  const one = u.pathname.match(/^\/api\/cafes\/(\d+)$/)
  if (one) {
    const c = cafes.find((x) => x.id === Number(one[1]))
    return { ok: Boolean(c), status: c ? 200 : 404, json: async () => (c ? detailFor(c) : { error: 'nope' }) }
  }
  const city = u.searchParams.get('city')
  const list = cafes.filter((c) => !city || city === 'All areas' || c.city === city)
  return { ok: true, status: 200, json: async () => list }
})

afterEach(() => { cleanup(); localStorage.clear(); window.location.hash = '' })
