// Chip group. Tapping a selected chip clears it, so every question can be skipped.
export default function MoodSelector({ label, options, value, onChange, multi = false }) {
  const isOn = (id) => (multi ? value.includes(id) : value === id)
  const toggle = (id) => {
    if (multi) onChange(value.includes(id) ? value.filter((v) => v !== id) : [...value, id])
    else onChange(value === id ? null : id)
  }
  return (
    <div className="q" role="group" aria-label={label}>
      <span className="q-label">{label}<em>{multi ? 'Pick any' : 'Optional'}</em></span>
      <div className="wrapchips">
        {options.map((o) => <button key={o.id} type="button" className="fchip" aria-pressed={isOn(o.id)} onClick={() => toggle(o.id)}>{o.label}</button>)}
      </div>
    </div>
  )
}
