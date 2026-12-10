import { useEffect, useState } from 'react'
import { labelOf } from '../../data/vibes'
import { directionsUrl } from '../../services/mapService'

export default function CafeMapPreview({ cafe, saved, onToggle, onClose, onExplore }) {
  const [open, setOpen] = useState(false)
  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])
  return (
    <div className={`preview ${open ? 'open' : ''}`} role="dialog" aria-label={cafe.name}>
      <button className="pv-close" onClick={onClose} aria-label="Close preview">✕</button>
      <img className="pv-img" src={cafe.img} alt={`${cafe.name} interior`} onError={(e) => { e.currentTarget.style.visibility = 'hidden' }} />
      <div className="pv-body">
        <h3>{cafe.name}</h3>
        <p className="meta">{cafe.area}, {cafe.city}</p>
        <p className="meta">★ {cafe.rating} ({cafe.reviews} sample reviews) · {'₹'.repeat(cafe.price)}</p>
        <p className="tags">{cafe.vibes.map((v) => labelOf[v]).join(', ')}</p>
      </div>
      <p className={`pv-desc ${open ? '' : 'clamp'}`}>{cafe.desc}</p>
      {open && (
        <ul className="pv-more">
          <li>Menu: {cafe.menu ? 'available (sample)' : 'not listed yet'}</li>
          <li>Hours: {cafe.hours}</li>
          <li>Location: {cafe.area}, {cafe.city} (approximate)</li>
        </ul>
      )}
      <div className="pv-actions">
        <button className="btn sm" onClick={() => setOpen((o) => !o)} aria-expanded={open}>{open ? 'Less info' : 'More info'}</button>
        <button className="pill" onClick={onExplore}>Explore nearby</button>
        <a className="pill" href={`#/cafe/${cafe.id}`}>View details</a>
        <a className="pill" href={directionsUrl(cafe)} target="_blank" rel="noreferrer">Directions</a>
        <button className="pill" aria-pressed={saved} onClick={() => onToggle(cafe)}>{saved ? 'Saved ♥' : 'Save ♡'}</button>
      </div>
    </div>
  )
}
