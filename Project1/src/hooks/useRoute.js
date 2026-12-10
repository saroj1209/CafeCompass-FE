import { useEffect, useState } from 'react'

// Tiny hash router: #/explore?vibe=cozy -> { path: '/explore', params, key }
const parse = () => {
  const hash = window.location.hash.slice(1) || '/'
  const [path, qs = ''] = hash.split('?')
  return { path, params: new URLSearchParams(qs), key: hash }
}

export default function useRoute() {
  const [route, setRoute] = useState(parse)
  useEffect(() => {
    const onChange = () => { setRoute(parse()); window.scrollTo(0, 0) }
    window.addEventListener('hashchange', onChange)
    return () => window.removeEventListener('hashchange', onChange)
  }, [])
  return route
}
