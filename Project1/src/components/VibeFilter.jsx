export const VIBES = [
  { id: 'aesthetic', label: 'Aesthetic', color: '#e9cdb4' },
  { id: 'nature', label: 'Nature', color: '#cfd8c4' },
  { id: 'study', label: 'Study', color: '#ead9bd' },
  { id: 'korean', label: 'Korean', color: '#d9b9a4' },
  { id: 'vintage', label: 'Vintage', color: '#dfe3cf' },
  { id: 'rooftop', label: 'Rooftop', color: '#e6d2c0' },
  { id: 'minimalist', label: 'Minimalist', color: '#e3d6c4' },
  { id: 'pet', label: 'Pet-friendly', color: '#d6dcc6' },
]

export default function VibeFilter({ active, onSelect }) {
  return (
    <div className="vibes" role="group" aria-label="Explore by vibe">
      {VIBES.map((v) => (
        <button key={v.id} className="vibe" aria-pressed={active === v.id} onClick={() => onSelect(active === v.id ? '' : v.id)}>
          <span className="ring"><i style={{ background: v.color }} /></span>
          {v.label}
        </button>
      ))}
    </div>
  )
}
