import { useEffect, useState } from 'react'
import { useApp } from '../context/AppContext'

const CITIES = ['All areas', 'Kalyan', 'Thane', 'Mumbai']
const LINKS = [['/', 'Discover'], ['/explore', 'Explore'], ['/search', 'Search'], ['/mood', 'Mood'], ['/saved', 'Saved']]
const NOTICES = ['Plain Grounds is listed as newly opened in Thane (sample).', 'Seoul Stove is trending this week (sample).', 'Moss Cup added new photos (sample).']

export default function Header({ path }) {
  const { city, setCity, say, saved, profile } = useApp()
  const [open, setOpen] = useState(false)
  const [bell, setBell] = useState(false)
  const [read, setRead] = useState(false)
  useEffect(() => {
    if (!open && !bell) return
    const onKey = (e) => { if (e.key === 'Escape') { setOpen(false); setBell(false) } }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, bell])
  const pick = (c) => { setCity(c); setOpen(false); say(c === 'All areas' ? 'Showing cafés everywhere' : `Showing cafés in ${c}`) }
  return (
    <header className="top">
      <a href="#/" className="logo">CafeCompass</a>
      <nav className="nav" aria-label="Main">
        {LINKS.map(([to, label]) => <a key={to} href={`#${to}`} aria-current={path === to ? 'page' : undefined}>{label}{to === '/saved' && saved.length > 0 && <span className="badge">{saved.length}</span>}</a>)}
      </nav>
      <div className="top-right">
        <div className="loc">
          <button className="pill" aria-expanded={open} onClick={() => { setOpen((o) => !o); setBell(false) }}>{city} ▾</button>
          {open && (<><div className="scrimfull" onClick={() => setOpen(false)} /><ul className="menu">{CITIES.map((c) => <li key={c}><button onClick={() => pick(c)}>{c}{c === city ? ' ✓' : ''}</button></li>)}</ul></>)}
        </div>
        <div className="loc">
          <button className="icon bell" aria-label="Notifications" aria-expanded={bell} onClick={() => { setBell((o) => !o); setOpen(false); setRead(true) }}>🔔{!read && <i className="dot" />}</button>
          {bell && (
            <>
              <div className="scrimfull" onClick={() => setBell(false)} />
              <div className="menu notices" role="dialog" aria-label="Notifications">
                <p className="fine">Sample notifications for this prototype</p>
                {NOTICES.map((n) => <p key={n}>{n}</p>)}
              </div>
            </>
          )}
        </div>
        <a className="avatar" href="#/profile" aria-label="Your profile">{profile.name.trim()[0]?.toUpperCase() ?? 'A'}</a>
      </div>
    </header>
  )
}
