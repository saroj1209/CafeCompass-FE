import { useEffect, useState } from 'react'

// useState that survives refreshes via localStorage.
export default function usePersisted(key, initial) {
  const [value, setValue] = useState(() => { try { const s = localStorage.getItem(key); return s ? JSON.parse(s) : initial } catch { return initial } })
  useEffect(() => { try { localStorage.setItem(key, JSON.stringify(value)) } catch { /* storage full or unavailable */ } }, [key, value])
  return [value, setValue]
}
