import { useState } from 'react'
import { matchCafes } from '../utils/moodMatch'
import { labelOf } from '../data/vibes'

const EXAMPLES = ['A peaceful café with greenery to read in', 'Affordable coffee and a cozy place to work', 'Romantic rooftop for a sunset date']

export default function MoodFinder({ cafes }) {
  const [text, setText] = useState('')
  const [results, setResults] = useState(null)
  const run = (t = text) => setResults(matchCafes(t, cafes))

  return (
    <section className="mood">
      <h2>Where are you feeling like going today?</h2>
      <p className="hint">Tell us your mood. We'll help you find your kind of place.</p>
      <textarea value={text} onChange={(e) => setText(e.target.value)} rows={3} aria-label="Describe your ideal café"
        placeholder="I want a peaceful café with greenery, affordable coffee and a comfortable place to read." />
      <div className="mood-actions">
        <button className="btn" disabled={!text.trim()} onClick={() => run()}>Find my café</button>
        <a className="pill" href={`#/mood${text.trim() ? `?q=${encodeURIComponent(text.trim())}` : ''}`}>Open full mood finder</a>
        <div className="chips">{EXAMPLES.map((e) => <button key={e} className="chip" onClick={() => { setText(e); run(e) }}>{e}</button>)}</div>
      </div>
      {results && (
        <div className="mood-results" aria-live="polite">
          {results.length ? results.map(({ cafe, reasons }) => (
            <div key={cafe.id} className="match">
              <img src={cafe.img} alt="" onError={(e) => { e.currentTarget.style.display = 'none' }} />
              <div>
                <h3>{cafe.name}</h3>
                <p className="meta">{cafe.area}, {cafe.city} · ★ {cafe.rating}</p>
                <p className="why">Matched on {reasons.join(' and ')} ({cafe.vibes.map((v) => labelOf[v]).join(', ')}).</p>
              </div>
            </div>
          )) : <p className="why">No sample café fits that yet. Try words like peaceful, greenery, rooftop or affordable.</p>}
          <p className="fine">Sample matching on illustrative tags. No AI model is connected yet, and quietness is not verified.</p>
        </div>
      )}
    </section>
  )
}
