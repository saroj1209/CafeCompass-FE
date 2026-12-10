import { useCallback, useState } from 'react'
import MapView from './MapView'
import CafeMapPreview from './CafeMapPreview'
import CafeCard from '../CafeCard'

export default function MapExplorer({ cafes, saved, onToggle, focusId = null }) {
  const [selectedId, setSelectedId] = useState(focusId)
  const [focus, setFocus] = useState(focusId ? { id: focusId, z: 15, n: 1 } : null)
  const selected = cafes.find((c) => c.id === selectedId)
  const close = useCallback(() => setSelectedId(null), [])
  const select = (id) => { setFocus(null); setSelectedId(id) }

  return (
    <div className="mapx">
      <div className="mapx-map">
        <MapView cafes={cafes} selectedId={selected ? selectedId : null} onSelect={select} focus={focus} />
        {selected && (
          <CafeMapPreview key={selected.id} cafe={selected} saved={saved.includes(selected.id)} onToggle={onToggle}
            onClose={close} onExplore={() => setFocus({ id: selected.id, z: 15, n: Date.now() })} />
        )}
      </div>
      <div className="mapx-list" aria-label="Cafés on the map">
        {cafes.map((c) => (
          <div key={c.id} className="mapx-item" data-on={c.id === selectedId} onClick={() => select(c.id)}>
            <CafeCard cafe={c} variant="row" saved={saved.includes(c.id)} onToggle={onToggle} />
          </div>
        ))}
      </div>
    </div>
  )
}
