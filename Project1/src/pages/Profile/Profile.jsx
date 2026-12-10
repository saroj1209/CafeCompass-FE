import { useEffect, useState } from 'react'
import CafeCard from '../../components/CafeCard'
import { useApp } from '../../context/AppContext'

const CITIES = ['All areas', 'Kalyan', 'Thane', 'Mumbai']
const MAX_PHOTOS = 12

// Shrinks a chosen photo so it fits in localStorage.
const shrink = (file) => new Promise((resolve, reject) => {
  const img = new Image()
  const url = URL.createObjectURL(file)
  img.onload = () => {
    const s = Math.min(1, 640 / Math.max(img.width, img.height))
    const c = document.createElement('canvas')
    c.width = Math.round(img.width * s); c.height = Math.round(img.height * s)
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height)
    URL.revokeObjectURL(url)
    resolve(c.toDataURL('image/jpeg', 0.7))
  }
  img.onerror = reject
  img.src = url
})

export default function Profile() {
  const { saved, onToggle, recent, profile, setProfile, photos, setPhotos, city, setCity, say, clearRecent, clearSaved, resetAll } = useApp()
  const [all, setAll] = useState([])
  const [form, setForm] = useState(profile)
  const [error, setError] = useState('')

  useEffect(() => { fetch('/api/cafes').then((r) => r.json()).then(setAll).catch(() => {}) }, [])
  const byId = Object.fromEntries(all.map((c) => [c.id, c]))
  const savedList = saved.map((i) => byId[i]).filter(Boolean)
  const recentList = recent.map((i) => byId[i]).filter(Boolean)

  const saveSettings = (e) => {
    e.preventDefault()
    if (!form.name.trim()) return setError('Please enter your name.')
    if (!/^\S+@\S+\.\S+$/.test(form.email)) return setError('Please enter a valid email address.')
    setError(''); setProfile({ name: form.name.trim(), email: form.email.trim() }); say('Settings saved')
  }
  const upload = async (e) => {
    const files = [...e.target.files].filter((f) => f.type.startsWith('image/')).slice(0, MAX_PHOTOS - photos.length)
    e.target.value = ''
    if (!files.length) return say(photos.length >= MAX_PHOTOS ? `You can keep up to ${MAX_PHOTOS} photos` : 'Please choose an image file')
    try { const added = await Promise.all(files.map(shrink)); setPhotos((p) => [...added, ...p]); say(`Added ${added.length} photo${added.length > 1 ? 's' : ''}`) }
    catch { say('That photo could not be read') }
  }
  const strip = (list, empty) => (list.length
    ? <div className="strip">{list.map((c) => <div key={c.id} className="strip-item"><CafeCard cafe={c} variant="strip" saved={saved.includes(c.id)} onToggle={onToggle} /></div>)}</div>
    : <p className="note slim">{empty}</p>)

  return (
    <div className="profile">
      <header className="p-head">
        <span className="p-avatar" aria-hidden="true">{profile.name.trim()[0]?.toUpperCase() ?? 'A'}</span>
        <div><h1 className="page-title">{profile.name}</h1><p className="meta">{profile.email}</p></div>
        <dl className="stats"><div><dt>Saved</dt><dd>{saved.length}</dd></div><div><dt>Viewed</dt><dd>{recent.length}</dd></div><div><dt>Photos</dt><dd>{photos.length}</dd></div></dl>
      </header>
      <p className="fine">This is a mock profile. Everything is stored only in this browser.</p>

      <section className="sec"><div className="sec-head"><h2>Saved cafés</h2><a className="pill" href="#/saved">See all</a></div>{strip(savedList.slice(0, 6), 'Nothing saved yet. Tap the heart on any café.')}</section>
      <section className="sec"><div className="sec-head"><h2>Recently viewed</h2></div>{strip(recentList, 'Cafés you open will show up here.')}</section>

      <section className="sec">
        <div className="sec-head"><div><h2>Your photographs</h2><p className="hint">Up to {MAX_PHOTOS}, kept on this device only.</p></div>
          <label className="btn sm">Add photos<input type="file" accept="image/*" multiple hidden onChange={upload} /></label></div>
        {photos.length ? (
          <div className="photo-grid">{photos.map((src, i) => (
            <figure key={src.slice(-24) + i}><img src={src} alt={`Your upload ${i + 1}`} />
              <button className="pill" onClick={() => { setPhotos((p) => p.filter((_, j) => j !== i)); say('Photo removed') }} aria-label={`Remove photo ${i + 1}`}>Remove</button></figure>
          ))}</div>
        ) : <p className="note slim">No photos yet. Add your favourite café shots.</p>}
      </section>

      <section className="sec">
        <div className="sec-head"><h2>Account settings</h2></div>
        <form className="settings" onSubmit={saveSettings} noValidate>
          <label>Name<input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></label>
          <label>Email<input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></label>
          <label>Default location<select className="select" value={city} onChange={(e) => setCity(e.target.value)}>{CITIES.map((c) => <option key={c}>{c}</option>)}</select></label>
          {error && <p className="form-error" role="alert">{error}</p>}
          <button className="btn" type="submit">Save settings</button>
        </form>
        <div className="danger">
          <button className="pill" onClick={() => { clearRecent(); say('Recently viewed cleared') }}>Clear recently viewed</button>
          <button className="pill" onClick={() => { clearSaved(); say('Saved cafés cleared') }}>Remove all saved</button>
          <button className="pill" onClick={() => { resetAll(); setForm({ name: 'Aarav Mehta', email: 'aarav@example.com' }) }}>Reset all local data</button>
        </div>
      </section>
    </div>
  )
}
