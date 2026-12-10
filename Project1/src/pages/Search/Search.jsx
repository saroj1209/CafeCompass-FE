import { useEffect, useMemo, useState } from 'react'
import CafeCard from '../../components/CafeCard'
import CategoryChips from '../../components/filters/CategoryChips'
import { useApp } from '../../context/AppContext'
import { applyFeed, SORTS } from '../../utils/feed'
import { km } from '../../utils/geo'

const CITIES = ['All areas', 'Kalyan', 'Thane', 'Mumbai']
const PURPOSES = [['Study or read', ['study']], ['Date', ['romantic', 'rooftop']], ['Hang out', ['aesthetic', 'cozy', 'pet']], ['Work', ['study', 'minimalist']]]
const EMPTY = { q: '', cats: [], purposes: [], minRating: 0, prices: [], flags: [], menu: false, maxKm: 0, sort: 'recommended' }
const toggleIn = (list, v) => (list.includes(v) ? list.filter((x) => x !== v) : [...list, v])

export default function Search({ params }) {
  const { city, setCity, saved, onToggle, say } = useApp()
  const [base, setBase] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [f, setF] = useState({ ...EMPTY, q: params.get('q') ?? '' })
  const [pos, setPos] = useState(null)
  const [panel, setPanel] = useState(false)
  const set = (patch) => setF((s) => ({ ...s, ...patch }))

  useEffect(() => {
    setLoading(true)
    fetch(`/api/cafes?${new URLSearchParams({ city })}`)
      .then((r) => { if (!r.ok) throw new Error(); return r.json() })
      .then((d) => { setBase(d); setError('') })
      .catch(() => setError('Could not reach the server. Start it with npm run server.'))
      .finally(() => setLoading(false))
  }, [city])

  const dist = useMemo(() => (pos ? Object.fromEntries(base.map((c) => [c.id, km(pos, c)])) : null), [pos, base])
  const purposeVibes = useMemo(() => [...new Set(PURPOSES.filter(([l]) => f.purposes.includes(l)).flatMap(([, v]) => v))], [f.purposes])
  const list = useMemo(() => applyFeed(base, { ...f, purposes: purposeVibes, dist }), [base, f, purposeVibes, dist])
  const count = [f.cats.length, f.purposes.length, f.minRating, f.prices.length, f.flags.length, f.menu, f.maxKm].filter(Boolean).length + (f.q.trim() ? 1 : 0)

  const pickDistance = (value) => {
    const maxKm = Number(value)
    if (!maxKm || pos) return set({ maxKm })
    if (!navigator.geolocation) return say('Location is not available in this browser')
    navigator.geolocation.getCurrentPosition(
      (p) => { setPos({ lat: p.coords.latitude, lng: p.coords.longitude }); set({ maxKm }) },
      () => say('Allow location access to filter by distance'),
    )
  }

  return (
    <div className="search-page">
      <h1 className="page-title">Search</h1>
      <p className="lead small">Search by café, area, city or vibe, then combine filters to narrow it down.</p>
      <div className="searchbox">
        <input value={f.q} onChange={(e) => set({ q: e.target.value })} placeholder="Find your next favourite café..." aria-label="Search cafés" />
        {f.q && <button className="clear" onClick={() => set({ q: '' })} aria-label="Clear search">✕</button>}
      </div>
      <CategoryChips selected={f.cats} onChange={(cats) => set({ cats })} />

      <div className="s-layout">
        <div>
          <button className="pill filter-toggle" aria-expanded={panel} onClick={() => setPanel((o) => !o)}>Filters{count ? ` (${count})` : ''}</button>
          <aside className={`fpanel ${panel ? 'open' : ''}`} aria-label="Filters">
            <label>Location
              <select className="select" value={city} onChange={(e) => setCity(e.target.value)}>{CITIES.map((c) => <option key={c}>{c}</option>)}</select>
            </label>
            <div><span className="flabel">Purpose (from sample tags)</span>
              <div className="wrapchips">{PURPOSES.map(([l]) => <button key={l} className="fchip small" aria-pressed={f.purposes.includes(l)} onClick={() => set({ purposes: toggleIn(f.purposes, l) })}>{l}</button>)}</div></div>
            <div><span className="flabel">Budget</span>
              <div className="wrapchips">{[1, 2, 3].map((p) => <button key={p} className="fchip small" aria-pressed={f.prices.includes(p)} onClick={() => set({ prices: toggleIn(f.prices, p) })}>{'₹'.repeat(p)}</button>)}</div></div>
            <label>Rating
              <select className="select" value={f.minRating} onChange={(e) => set({ minRating: Number(e.target.value) })}><option value={0}>Any rating</option><option value={4}>4.0 and up</option><option value={4.5}>4.5 and up</option></select>
            </label>
            <label>Distance from you
              <select className="select" value={f.maxKm} onChange={(e) => pickDistance(e.target.value)}><option value={0}>Any distance</option><option value={5}>Within 5 km</option><option value={10}>Within 10 km</option><option value={25}>Within 25 km</option></select>
            </label>
            <div className="wrapchips">
              <button className="fchip small" aria-pressed={f.flags.includes('trending')} onClick={() => set({ flags: toggleIn(f.flags, 'trending') })}>Trending</button>
              <button className="fchip small" aria-pressed={f.flags.includes('isNew')} onClick={() => set({ flags: toggleIn(f.flags, 'isNew') })}>Newly opened</button>
              <button className="fchip small" aria-pressed={f.menu} onClick={() => set({ menu: !f.menu })}>Menu available</button>
            </div>
            {count > 0 && <button className="pill" onClick={() => setF({ ...EMPTY, sort: f.sort })}>Clear all filters</button>}
          </aside>
        </div>

        <div>
          <div className="count">
            <span aria-live="polite">{loading ? 'Searching...' : `${list.length} ${list.length === 1 ? 'café' : 'cafés'}`}</span>
            <select className="select" value={f.sort} onChange={(e) => set({ sort: e.target.value })} aria-label="Sort results">
              {SORTS.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
              {pos && <option value="distance">Nearest first</option>}
            </select>
          </div>
          {error ? <p className="note">{error}</p> : loading ? [1, 2, 3].map((i) => <div key={i} className="skel" style={{ height: 140 }} />)
            : list.length ? <div className="results">{list.map((c) => <CafeCard key={c.id} cafe={c} variant="result" distance={dist?.[c.id]} saved={saved.includes(c.id)} onToggle={onToggle} />)}</div>
            : <div className="note"><h3>No cafés match your search</h3><p>Try fewer filters, another spelling, or a wider distance.</p><button className="pill" onClick={() => setF({ ...EMPTY, sort: f.sort })}>Clear all filters</button></div>}
        </div>
      </div>
      <p className="foot">Café listings, ratings and tags are sample data for this prototype, not live information.</p>
    </div>
  )
}
