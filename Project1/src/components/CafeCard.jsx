import { labelOf } from '../data/vibes'

// variants: masonry (default), feature, strip, tall, row (compact), result (search list)
export default function CafeCard({ cafe, saved, onToggle, variant = 'masonry', distance, reason }) {
  const href = `#/cafe/${cafe.id}`
  const label = cafe.trending ? <span className="tag">Trending</span> : cafe.isNew ? <span className="tag new">Newly opened</span> : null
  const save = (
    <button className="save" aria-pressed={saved} aria-label={saved ? `Remove ${cafe.name} from saved` : `Save ${cafe.name}`} onClick={(e) => { e.stopPropagation(); onToggle(cafe) }}>
      <span key={String(saved)} className="pop">{saved ? '♥' : '♡'}</span>
    </button>
  )
  const photo = (
    <a href={href} className="ph-link" tabIndex={-1} aria-hidden="true">
      <div className="ph" style={variant === 'masonry' ? { height: cafe.h } : undefined}>
        <img src={cafe.img} alt="" loading="lazy" onError={(e) => { e.currentTarget.style.display = 'none' }} />
      </div>
    </a>
  )
  const title = <h3><a href={href}>{cafe.name}</a></h3>
  const meta = <p className="meta">{cafe.area}, {cafe.city} · ★ {cafe.rating} · {'₹'.repeat(cafe.price)}{distance != null ? ` · ${distance.toFixed(1)} km away` : ''}</p>

  if (variant === 'row' || variant === 'result') {
    return (
      <article className={`card row ${variant === 'result' ? 'result' : ''}`}>
        {photo}
        <div>{title}{meta}{variant === 'result' && <p className="desc">{cafe.desc}</p>}<p className="tags">{cafe.vibes.slice(0, 3).map((v) => labelOf[v]).join(', ')}</p></div>
        {save}
      </article>
    )
  }
  return (
    <article className={`card ${variant}`}>
      <div className="media">{photo}{label}{save}</div>
      {title}{meta}
      {reason && <p className="reason">{reason}</p>}
      {(variant === 'tall' || variant === 'feature') && <p className="desc">{cafe.desc}</p>}
    </article>
  )
}
