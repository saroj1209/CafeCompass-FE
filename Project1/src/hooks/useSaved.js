import { useEffect, useState } from 'react'

const KEY = 'cafecompass:saved'
const read = () => { try { return JSON.parse(localStorage.getItem(KEY)) || [] } catch { return [] } }

export default function useSaved() {
  const [saved, setSaved] = useState(read)
  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify(saved)) } catch { /* storage unavailable */ } }, [saved])
  const toggle = (id) => setSaved((s) => (s.includes(id) ? s.filter((i) => i !== id) : [...s, id]))
  return [saved, toggle]
}
