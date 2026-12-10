import { useEffect, useRef, useState } from 'react'
import MoodSelector from '../../components/mood/MoodSelector'
import RecommendationCard from '../../components/mood/RecommendationCard'
import { VIBES } from '../../data/vibes'
import { MOODS, PURPOSES, NOISE, BUDGETS, DISTANCES } from '../../data/moodOptions'
import { getRecommendations } from '../../services/recommendationService'
import { useApp } from '../../context/AppContext'

const locate = () => new Promise((resolve) => {
  if (!navigator.geolocation) return resolve(null)
  navigator.geolocation.getCurrentPosition((p) => resolve({ lat: p.coords.latitude, lng: p.coords.longitude }), () => resolve(null), { timeout: 8000 })
})

export default function MoodDiscovery({ params }) {
  const { city, saved, onToggle, say } = useApp()
  const empty = { moods: [], purposes: [], ambience: [], noise: null, budget: null, maxKm: null, text: params.get('q') ?? '' }
  const [p, setP] = useState(empty)
  const [cafes, setCafes] = useState([])
  const [results, setResults] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const out = useRef(null)
  const set = (patch) => setP((s) => ({ ...s, ...patch }))

  useEffect(() => {
    fetch(`/api/cafes?${new URLSearchParams({ city })}`)
      .then((r) => { if (!r.ok) throw new Error(); return r.json() })
      .then((d) => { setCafes(d); setError('') })
      .catch(() => setError('Could not reach the server. Start it with npm run server.'))
  }, [city])

  const hasInput = p.moods.length || p.purposes.length || p.ambience.length || p.noise || p.budget || p.maxKm || p.text.trim()

  const submit = async () => {
    setLoading(true)
    let origin = null
    if (p.maxKm) {
      origin = await locate()
      if (!origin) say('Location was not shared, so distance was skipped')
    }
    const res = await getRecommendations({ ...p, maxKm: origin ? p.maxKm : null }, cafes, origin)
    setResults({ list: res, usedDistance: Boolean(origin) })
    setLoading(false)
    setTimeout(() => out.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 60)
  }
  const reset = () => { setP({ ...empty, text: '' }); setResults(null) }

  return (
    <div className="mood-page">
      <h1 className="page-title">Find a café that matches your mood</h1>
      <p className="lead small">Answer what you like, or skip anything you don't care about. We'll match it against café tags.</p>

      <div className="m-layout">
        <form className="m-form" onSubmit={(e) => { e.preventDefault(); if (hasInput && !loading) submit() }}>
          <MoodSelector label="Mood" options={MOODS} value={p.moods} onChange={(moods) => set({ moods })} multi />
          <MoodSelector label="Purpose" options={PURPOSES} value={p.purposes} onChange={(purposes) => set({ purposes })} multi />
          <MoodSelector label="Preferred ambience" options={VIBES.map(({ id, label }) => ({ id, label }))} value={p.ambience} onChange={(ambience) => set({ ambience })} multi />
          <MoodSelector label="Noise preference" options={NOISE} value={p.noise} onChange={(noise) => set({ noise })} />
          <MoodSelector label="Budget" options={BUDGETS} value={p.budget} onChange={(budget) => set({ budget })} />
          <MoodSelector label="Travel distance" options={DISTANCES} value={p.maxKm} onChange={(maxKm) => set({ maxKm })} />
          {p.maxKm && <p className="fine">We'll ask for your location when you search. It is only used in your browser to work out distances.</p>}
          <label className="q">
            <span className="q-label">In your own words<em>Optional</em></span>
            <textarea rows={4} value={p.text} onChange={(e) => set({ text: e.target.value })}
              placeholder="I want a peaceful café for working, with beautiful interiors, greenery, affordable food and good coffee." />
          </label>
          <div className="mood-actions">
            <button className="btn" type="submit" disabled={!hasInput || loading || Boolean(error)}>{loading ? 'Finding matches...' : 'Find my café'}</button>
            {hasInput ? <button type="button" className="pill" onClick={reset}>Start over</button> : <span className="fine">Pick at least one preference, or describe what you want.</span>}
          </div>
          {error && <p className="fine">{error}</p>}
        </form>

        <div ref={out} className="m-results" aria-live="polite">
          {loading ? [1, 2].map((i) => <div key={i} className="skel" style={{ height: 220 }} />)
            : !results ? <div className="note"><h3>Your matches will appear here</h3><p>Choose a few preferences and press Find my café.</p></div>
            : results.list.length ? (
              <>
                <p className="fine">Sample matching on illustrative tags. No AI model is connected, and noise or study suitability is not verified from photos.{!results.usedDistance && p.maxKm ? ' Distance was skipped.' : ''}</p>
                {results.list.map((r) => <RecommendationCard key={r.cafe.id} rec={r} saved={saved.includes(r.cafe.id)} onToggle={onToggle} />)}
              </>
            ) : <div className="note"><h3>No cafés fit all of that</h3><p>Try dropping the distance or budget, or choose fewer ambience tags.</p></div>}
        </div>
      </div>
    </div>
  )
}
