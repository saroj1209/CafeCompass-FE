import { directionsUrl } from '../../services/mapService'

export default function RecommendationCard({ rec, saved, onToggle }) {
  const { cafe, level, matched, reasons, drawbacks, distanceKm } = rec
  return (
    <article className="rec">
      <a href={`#/cafe/${cafe.id}`} className="rec-photo" aria-hidden="true" tabIndex={-1}>
        <img src={cafe.img} alt="" loading="lazy" onError={(e) => { e.currentTarget.style.display = 'none' }} />
      </a>
      <div className="rec-body">
        <span className={`level ${level.split(' ')[0].toLowerCase()}`}>{level}</span>
        <h3><a href={`#/cafe/${cafe.id}`}>{cafe.name}</a></h3>
        <p className="meta">{cafe.area}, {cafe.city} · ★ {cafe.rating} · {'₹'.repeat(cafe.price)} · {distanceKm != null ? `${distanceKm.toFixed(1)} km away` : 'Distance not checked'}</p>
        <p className="tags">Matching vibe: {matched.join(', ')}</p>
        <h4>Why it matches</h4>
        <ul>{reasons.map((r) => <li key={r}>{r}</li>)}</ul>
        {drawbacks.length > 0 && <><h4>Worth knowing</h4><ul className="warn">{drawbacks.map((d) => <li key={d}>{d}</li>)}</ul></>}
        <div className="pv-actions">
          <a className="btn sm" href={`#/cafe/${cafe.id}`}>View details</a>
          <a className="pill" href={directionsUrl(cafe)} target="_blank" rel="noreferrer">Directions</a>
          <button className="pill" aria-pressed={saved} onClick={() => onToggle(cafe)}>{saved ? 'Saved ♥' : 'Save ♡'}</button>
        </div>
      </div>
    </article>
  )
}
