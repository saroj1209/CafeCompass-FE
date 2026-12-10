import { useEffect, useMemo, useState } from 'react'
import CafeCard from '../../components/CafeCard'
import CategoryChips from '../../components/filters/CategoryChips'
import FilterBar from '../../components/filters/FilterBar'
import ViewToggle from '../../components/filters/ViewToggle'
import MapExplorer from '../../components/map/MapExplorer'
import { useApp } from '../../context/AppContext'
import { applyFeed } from '../../utils/feed'
import { labelOf } from '../../data/vibes'

const EMPTY = { q: '', cats: [], minRating: 0, prices: [], flags: [], sort: 'recommended' }

export default function Explore({ params }) {
  const { city, saved, onToggle } = useApp()
  const [base, setBase] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [f, setF] = useState(() => ({ ...EMPTY, cats: params.get('vibe') ? [params.get('vibe')] : [] }))
  const [view, setView] = useState(params.get('view') === 'map' ? 'map' : 'feed')
  const set = (patch) => setF((s) => ({ ...s, ...patch }))

  useEffect(() => {
    setLoading(true)
    fetch(`/api/cafes?${new URLSearchParams({ city })}`)
      .then((r) => { if (!r.ok) throw new Error(); return r.json() })
      .then((d) => { setBase(d); setError('') })
      .catch(() => setError('Could not reach the server. Start it with npm run server.'))
      .finally(() => setLoading(false))
  }, [city])

  const list = useMemo(() => applyFeed(base, f), [base, f])
  // "For you" labels: based on the vibes of cafés you have saved.
  const reasons = useMemo(() => {
    if (!saved.length) return {}
    const counts = {}
    base.filter((c) => saved.includes(c.id)).forEach((c) => c.vibes.forEach((v) => { counts[v] = (counts[v] || 0) + 1 }))
    const top = Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 2).map(([v]) => v)
    const out = {}
    base.forEach((c) => { const v = top.find((t) => c.vibes.includes(t)); if (v && !saved.includes(c.id)) out[c.id] = `Matches your saved ${labelOf[v]} picks` })
    return out
  }, [base, saved])
  const active = f.q.trim() || f.cats.length || f.minRating || f.prices.length || f.flags.length
  const reset = () => setF({ ...EMPTY, sort: f.sort })

  return (
    <div className="explore">
      <div className="page-head"><h1 className="page-title">Explore</h1><ViewToggle view={view} onChange={setView} /></div>
      <p className="lead small">Browse every café by photo, then narrow it down by vibe, budget and rating.</p>

      <div className="searchbox">
        <input value={f.q} onChange={(e) => set({ q: e.target.value })} placeholder="Search by café, area, city or vibe" aria-label="Search cafés" />
        {f.q && <button className="clear" onClick={() => set({ q: '' })} aria-label="Clear search">✕</button>}
      </div>

      <CategoryChips selected={f.cats} onChange={(cats) => set({ cats })} />
      <FilterBar f={f} onChange={set} />

      {error ? <p className="note">{error}</p> : loading ? (
        <div className="masonry feed">{[260, 200, 300, 230, 280, 210].map((h, i) => <div key={i} className="skel" style={{ height: h }} />)}</div>
      ) : (
        <>
          <div className="count" aria-live="polite">
            <span>{list.length} {list.length === 1 ? 'café' : 'cafés'}{city !== 'All areas' ? ` in ${city}` : ''}</span>
            {active ? <button className="pill" onClick={reset}>Clear filters</button> : null}
          </div>
          {list.length ? (
            view === 'map' ? <MapExplorer cafes={list} saved={saved} onToggle={onToggle} focusId={Number(params.get('focus')) || null} /> : <div className="masonry feed">{list.map((c) => <CafeCard key={c.id} cafe={c} reason={reasons[c.id]} saved={saved.includes(c.id)} onToggle={onToggle} />)}</div>
          ) : (
            <div className="note"><h3>No cafés match these filters</h3><p>Loosen the rating or budget, pick fewer vibes, or switch the location to All areas.</p><button className="pill" onClick={reset}>Clear filters</button></div>
          )}
        </>
      )}
      <p className="foot">Café listings, ratings and tags are sample data for this prototype, not live information.</p>
    </div>
  )
}
