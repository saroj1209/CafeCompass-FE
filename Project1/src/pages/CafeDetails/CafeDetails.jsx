import { useEffect, useState } from 'react'
import Gallery from '../../components/gallery/Gallery'
import ReviewCard from '../../components/cafe/ReviewCard'
import MenuSection from '../../components/cafe/MenuSection'
import { useApp } from '../../context/AppContext'
import { labelOf } from '../../data/vibes'
import { directionsUrl } from '../../services/mapService'

export default function CafeDetails({ id }) {
  const { saved, onToggle, addRecent } = useApp()
  const [cafe, setCafe] = useState(null)
  const [state, setState] = useState('loading')

  useEffect(() => {
    setState('loading')
    fetch(`/api/cafes/${id}`)
      .then((r) => { if (r.status === 404) { setState('missing'); return null } if (!r.ok) throw new Error(); return r.json() })
      .then((d) => { if (d) { setCafe(d); setState('ok'); addRecent(d.id) } })
      .catch(() => setState('error'))
  }, [id])

  if (state === 'loading') return <div className="detail"><div className="skel" style={{ height: 380 }} /></div>
  if (state !== 'ok') {
    return (
      <div className="note detail">
        <h3>{state === 'missing' ? 'We could not find that café' : 'Could not reach the server'}</h3>
        <p>{state === 'missing' ? 'It may have been removed from the sample data.' : 'Start it with npm run server.'}</p>
        <a className="pill" href="#/explore">Back to Explore</a>
      </div>
    )
  }
  const isSaved = saved.includes(cafe.id)

  return (
    <div className="detail">
      <a className="back" href="#/explore">← Back to Explore</a>
      <header className="d-head">
        <div>
          <h1>{cafe.name}</h1>
          <p className="meta">{cafe.area}, {cafe.city} · ★ {cafe.rating} ({cafe.reviews} sample reviews) · {'₹'.repeat(cafe.price)}</p>
          <div className="vtags">{cafe.vibes.map((v) => <span key={v}>{labelOf[v]}</span>)}</div>
        </div>
        <button className="btn" aria-pressed={isSaved} onClick={() => onToggle(cafe)}>{isSaved ? 'Saved ♥' : 'Save café ♡'}</button>
      </header>

      <Gallery images={cafe.images} name={cafe.name} />

      <div className="d-grid">
        <div className="d-main">
          <section>
            <h2>About</h2>
            <p>{cafe.desc}</p>
            <dl className="facts">
              <div><dt>Vibe tags</dt><dd>{cafe.vibes.map((v) => labelOf[v]).join(', ')} (sample tags)</dd></div>
              <div><dt>Noise level</dt><dd>{cafe.noise ?? 'Not verified yet'}</dd></div>
              <div><dt>Study suitability</dt><dd>{cafe.studyVerified ?? 'Not verified yet'}</dd></div>
            </dl>
          </section>

          <section>
            <h2>Reviews</h2>
            <div className="rating-box"><span className="big">{cafe.rating}</span><span className="meta">out of 5 · {cafe.reviews} sample reviews</span></div>
            <div className="insights">
              <p className="fine">Review insights (sample): illustrative themes, not generated from real reviews.</p>
              <p><strong>Often mentioned:</strong> {cafe.insights.themes.join(', ')}</p>
              <p><strong>Worth knowing:</strong> {cafe.insights.watchouts.join(', ')}</p>
            </div>
            <div className="reviews">{cafe.reviewList.map((r) => <ReviewCard key={r.id} review={r} />)}</div>
          </section>

          <section>
            <h2>Menu and prices</h2>
            {cafe.menuSections.length ? (
              <>
                <p className="fine">Sample menu and prices for the prototype.</p>
                <div className="menu-grid">{cafe.menuSections.map((s) => <MenuSection key={s.category} section={s} />)}</div>
                <h3 className="sub">Menu photographs (sample)</h3>
                <Gallery images={cafe.menuImages} name={`${cafe.name} menu`} />
              </>
            ) : <p className="meta">This café has not listed a menu yet.</p>}
          </section>
        </div>

        <aside className="d-side">
          <h2>Visit</h2>
          <p className="meta">{cafe.address}</p>
          <table className="hours"><tbody>{cafe.hoursTable.map(([d, h]) => <tr key={d}><th>{d}</th><td>{h}</td></tr>)}</tbody></table>
          <p className="fine">Opening hours are sample data.</p>
          <p className="fine">Source: {cafe.source}. Last updated {cafe.updated}.</p>
          <p className="meta"><strong>Phone:</strong> {cafe.phone}</p>
          <p className="meta"><strong>Instagram:</strong> {cafe.instagram ? <a href={cafe.instagram} target="_blank" rel="noreferrer">Official profile</a> : 'Not listed yet'}</p>
          <div className="side-actions">
            <a className="btn" href={`#/explore?view=map&focus=${cafe.id}`}>Explore on CafeCompass</a>
            <a className="pill" href={directionsUrl(cafe)} target="_blank" rel="noreferrer">Open in Google Maps</a>
          </div>
        </aside>
      </div>
    </div>
  )
}
