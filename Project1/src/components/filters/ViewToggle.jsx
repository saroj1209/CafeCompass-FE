export default function ViewToggle({ view, onChange }) {
  return (
    <div className="seg" role="group" aria-label="Feed or map view">
      {[['feed', 'Feed'], ['map', 'Map']].map(([id, label]) => (
        <button key={id} aria-pressed={view === id} onClick={() => onChange(id)}>{label}</button>
      ))}
    </div>
  )
}
