import { useEffect, useState } from 'react'
import CafeCard from '../../components/CafeCard'
import { useApp } from '../../context/AppContext'

export default function Saved() {
  const { saved, onToggle } = useApp()
  const [all, setAll] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    fetch('/api/cafes')
      .then((r) => { if (!r.ok) throw new Error(); return r.json() })
      .then(setAll)
      .catch(() => setError('Could not reach the server. Start it with npm run server.'))
      .finally(() => setLoading(false))
  }, [])

  const list = all.filter((c) => saved.includes(c.id))
  return (
    <div className="explore">
      <h1 className="page-title">Saved cafés</h1>
      <p className="lead small">Your bookmarks stay on this device, even after you refresh.</p>
      {error ? <p className="note">{error}</p> : loading ? (
        <div className="masonry feed">{[260, 200, 300].map((h, i) => <div key={i} className="skel" style={{ height: h }} />)}</div>
      ) : list.length ? (
        <>
          <p className="count"><span>{list.length} saved {list.length === 1 ? 'café' : 'cafés'}</span></p>
          <div className="masonry feed">{list.map((c) => <CafeCard key={c.id} cafe={c} saved onToggle={onToggle} />)}</div>
        </>
      ) : (
        <div className="note"><h3>Nothing saved yet</h3><p>Tap the heart on any café to keep it here.</p><a className="pill" href="#/explore">Explore cafés</a></div>
      )}
    </div>
  )
}
