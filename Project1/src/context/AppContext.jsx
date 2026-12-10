import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import usePersisted from '../hooks/usePersisted'

const Ctx = createContext(null)
const DEFAULT_PROFILE = { name: 'Aarav Mehta', email: 'aarav@example.com' }

export function AppProvider({ children }) {
  const [city, setCity] = useState('All areas')
  const [saved, setSaved] = usePersisted('cafecompass:saved', [])
  const [recent, setRecent] = usePersisted('cafecompass:recent', [])
  const [profile, setProfile] = usePersisted('cafecompass:profile', DEFAULT_PROFILE)
  const [photos, setPhotos] = usePersisted('cafecompass:photos', [])
  const [toast, setToast] = useState(null)

  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => setToast(null), 2000)
    return () => clearTimeout(t)
  }, [toast])

  const say = useCallback((text) => setToast({ id: Date.now(), text }), [])
  const addRecent = useCallback((id) => setRecent((r) => [id, ...r.filter((x) => x !== id)].slice(0, 8)), [setRecent])
  const onToggle = (cafe) => {
    const on = saved.includes(cafe.id)
    setSaved((s) => (on ? s.filter((i) => i !== cafe.id) : [...s, cafe.id]))
    say(on ? `Removed ${cafe.name} from saved` : `Saved ${cafe.name}`)
  }
  const resetAll = () => { setSaved([]); setRecent([]); setPhotos([]); setProfile(DEFAULT_PROFILE); say('Local data cleared') }

  const value = { city, setCity, saved, onToggle, say, recent, addRecent, profile, setProfile, photos, setPhotos, clearSaved: () => setSaved([]), clearRecent: () => setRecent([]), resetAll }
  return (
    <Ctx.Provider value={value}>
      {children}
      {toast && <div className="toast" key={toast.id} role="status">{toast.text}</div>}
    </Ctx.Provider>
  )
}

// eslint-disable-next-line react-hooks/exhaustive-deps
// eslint-disable-next-line react-refresh/only-export-components
export const useApp = () => useContext(Ctx)
