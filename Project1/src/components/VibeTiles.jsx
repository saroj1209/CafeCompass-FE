import { VIBES } from '../data/vibes'

export default function VibeTiles({ active, onSelect }) {
  return (
    <div className="tiles" role="group" aria-label="Explore by mood and vibe">
      {VIBES.map((v) => (
        <button key={v.id} className="tile" aria-pressed={active === v.id} onClick={() => onSelect(active === v.id ? '' : v.id)} style={{ background: v.color }}>
          <img src={v.img} alt="" loading="lazy" onError={(e) => { e.currentTarget.style.display = 'none' }} />
          <span className="scrim" />
          <span className="tile-label">{v.label}</span>
          {active === v.id && <span className="tick">✓</span>}
        </button>
      ))}
    </div>
  )
}
