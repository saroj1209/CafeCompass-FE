import { SORTS } from '../../utils/feed'

const toggleIn = (list, v) => (list.includes(v) ? list.filter((x) => x !== v) : [...list, v])

export default function FilterBar({ f, onChange }) {
  return (
    <div className="filters">
      <select className="select" value={f.sort} onChange={(e) => onChange({ sort: e.target.value })} aria-label="Sort cafés">
        {SORTS.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
      </select>
      <select className="select" value={f.minRating} onChange={(e) => onChange({ minRating: Number(e.target.value) })} aria-label="Minimum rating">
        <option value={0}>Any rating</option><option value={4}>4.0 and up</option><option value={4.5}>4.5 and up</option>
      </select>
      <div className="group" role="group" aria-label="Budget">
        {[1, 2, 3].map((p) => <button key={p} className="fchip small" aria-pressed={f.prices.includes(p)} onClick={() => onChange({ prices: toggleIn(f.prices, p) })}>{'₹'.repeat(p)}</button>)}
      </div>
      <button className="fchip small" aria-pressed={f.flags.includes('trending')} onClick={() => onChange({ flags: toggleIn(f.flags, 'trending') })}>Trending</button>
      <button className="fchip small" aria-pressed={f.flags.includes('isNew')} onClick={() => onChange({ flags: toggleIn(f.flags, 'isNew') })}>Newly opened</button>
    </div>
  )
}
