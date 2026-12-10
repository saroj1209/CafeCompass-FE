import { useEffect, useMemo, useRef, useState } from 'react'
import { useApp } from '../../context/AppContext'
import Section from '../../components/Section'
import CafeCard from '../../components/CafeCard'
import VibeTiles from '../../components/VibeTiles'
import MoodFinder from '../../components/MoodFinder'
import { labelOf } from '../../data/vibes'

export default function Home() {
  const { city, saved, onToggle, say } = useApp()
  const [vibe, setVibe] = useState('')
  const [q, setQ] = useState('')
  const [base, setBase] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const strip = useRef(null)

  useEffect(() => {
    setLoading(true)
    fetch(`/api/cafes?${new URLSearchParams({ city })}`)
      .then((r) => { if (!r.ok) throw new Error(); return r.json() })
      .then((d) => { setBase(d); setError('') })
      .catch(() => setError('Could not reach the server. Start it with npm run server.'))
      .finally(() => setLoading(false))
  }, [city])


  const term = q.trim().toLowerCase()
  const filtering = Boolean(vibe || term)
  const results = useMemo(() => base.filter((c) => (!vibe || c.vibes.includes(vibe)) &&
    (!term || `${c.name} ${c.area} ${c.city} ${c.desc} ${c.vibes.map((v) => labelOf[v]).join(' ')}`.toLowerCase().includes(term))), [base, vibe, term])
  const clear = () => { setVibe(''); setQ('') }
  const card = (c, variant) => <CafeCard key={c.id} cafe={c} variant={variant} saved={saved.includes(c.id)} onToggle={onToggle} />

  const trending = base.filter((c) => c.trending).sort((a, b) => b.rating - a.rating).slice(0, 3)
  const newly = base.filter((c) => c.isNew)
  const popular = [...base].sort((a, b) => b.rating * Math.log(b.reviews) - a.rating * Math.log(a.reviews)).slice(0, 6)
  const gems = base.filter((c) => c.gem).slice(0, 3)
  const recent = [...base].sort((a, b) => b.id - a.id).slice(0, 8)

  return (
    <div>
      <section className="hero">
        <h1>Find a café that matches your mood</h1>
        <p className="lead">Fresh openings, quiet corners and rooftop views across Kalyan, Thane and Mumbai.</p>
        <div className="searchbox">
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Find your next favourite café..." aria-label="Search cafés" />
          {q && <button className="clear" onClick={() => setQ('')} aria-label="Clear search">✕</button>}
        </div>
      </section>

      <Section title="Explore by mood and vibe" hint="Pick one to browse it in Explore"><VibeTiles active={vibe} onSelect={(id) => { window.location.hash = id ? `#/explore?vibe=${id}` : '#/explore' }} /></Section>

      {error ? <p className="note">{error}</p> : loading ? (
        <div className="masonry">{[260, 200, 300, 230, 280, 210].map((h, i) => <div key={i} className="skel" style={{ height: h }} />)}</div>
      ) : filtering ? (
        <Section title={`${results.length} ${results.length === 1 ? 'café' : 'cafés'} found`} hint={vibe ? labelOf[vibe] : undefined}
          action={<div className="acts">{vibe && <a className="pill" href={`#/explore?vibe=${vibe}`}>Open in Explore</a>}<button className="pill" onClick={clear}>Clear filters</button></div>}>
          {results.length ? <div className="masonry">{results.map((c) => card(c))}</div>
            : <div className="note"><h3>No cafés match yet</h3><p>Try another vibe, a different spelling, or switch the location to All areas.</p><button className="pill" onClick={clear}>Clear filters</button></div>}
        </Section>
      ) : base.length === 0 ? <p className="note">No cafés listed for this location yet.</p> : (
        <>
          <MoodFinder cafes={base} />
          {newly.length > 0 && (
            <Section title="Newly opened" hint="Illustrative opening info for this prototype"
              action={<div className="arrows"><button className="icon" aria-label="Scroll back" onClick={() => strip.current?.scrollBy({ left: -320, behavior: 'smooth' })}>‹</button><button className="icon" aria-label="Scroll forward" onClick={() => strip.current?.scrollBy({ left: 320, behavior: 'smooth' })}>›</button></div>}>
              <div className="strip" ref={strip}>{newly.map((c) => <div key={c.id} className="strip-item">{card(c, 'strip')}</div>)}</div>
            </Section>
          )}
          {trending.length > 0 && (
            <Section title="Trending near you" hint="What people are saving this week">
              <div className="trend">{trending.map((c, i) => card(c, i === 0 ? 'feature' : 'strip'))}</div>
            </Section>
          )}
          <Section title="Popular in your area" hint="Highest rated and most reviewed"><div className="rows">{popular.map((c) => card(c, 'row'))}</div></Section>
          {gems.length > 0 && <Section title="Hidden gems" hint="Smaller spots with a story in every corner"><div className="gems">{gems.map((c) => card(c, 'tall'))}</div></Section>}
          <Section title="Recently discovered" hint="Newest listings"><div className="masonry">{recent.map((c) => card(c))}</div></Section>
        </>
      )}

      <p className="foot">Café listings, ratings and tags are sample data for this prototype, not live information.</p>
    </div>
  )
}
