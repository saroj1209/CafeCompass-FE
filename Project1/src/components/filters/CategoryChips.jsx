import { VIBES } from '../../data/vibes'

export default function CategoryChips({ selected, onChange }) {
  const toggle = (id) => onChange(selected.includes(id) ? selected.filter((v) => v !== id) : [...selected, id])
  return (
    <div className="chipbar" role="group" aria-label="Filter by category">
      <button className="fchip" aria-pressed={selected.length === 0} onClick={() => onChange([])}>All</button>
      {VIBES.map((v) => <button key={v.id} className="fchip" aria-pressed={selected.includes(v.id)} onClick={() => toggle(v.id)}>{v.label}</button>)}
    </div>
  )
}
