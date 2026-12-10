import { useCallback, useEffect, useRef, useState } from 'react'

// A small slippy map built from OpenStreetMap tiles: drag to pan, wheel or buttons to zoom.
const T = 256, MIN = 9, MAX = 17
const proj = (lat, lng, z) => {
  const s = T * 2 ** z, sin = Math.sin((lat * Math.PI) / 180)
  return { x: ((lng + 180) / 360) * s, y: (0.5 - Math.log((1 + sin) / (1 - sin)) / (4 * Math.PI)) * s }
}
const unproj = (x, y, z) => {
  const s = T * 2 ** z, n = Math.PI - (2 * Math.PI * y) / s
  return { lat: (180 / Math.PI) * Math.atan(0.5 * (Math.exp(n) - Math.exp(-n))), lng: (x / s) * 360 - 180 }
}

function fit(cafes, w, h) {
  if (!cafes.length) return { z: 10, ...proj(19.15, 73.0, 10) }
  const lats = cafes.map((c) => c.lat), lngs = cafes.map((c) => c.lng)
  const [a, b, c, d] = [Math.max(...lats), Math.min(...lats), Math.min(...lngs), Math.max(...lngs)]
  let z = MIN
  for (let t = MAX - 2; t >= MIN; t--) {
    const p = proj(a, c, t), q = proj(b, d, t)
    if (q.x - p.x <= w - 140 && q.y - p.y <= h - 140) { z = t; break }
  }
  const m = proj((a + b) / 2, (c + d) / 2, z)
  return { z, cx: m.x, cy: m.y }
}

export default function MapView({ cafes, selectedId, onSelect, focus }) {
  const box = useRef(null)
  const drag = useRef(null)
  const [size, setSize] = useState({ w: 0, h: 0 })
  const [view, setView] = useState({ z: 10, cx: 0, cy: 0 })
  const sig = cafes.map((c) => c.id).join()

  useEffect(() => {
    const ro = new ResizeObserver(([e]) => setSize({ w: e.contentRect.width, h: e.contentRect.height }))
    ro.observe(box.current)
    return () => ro.disconnect()
  }, [])

  const fitAll = useCallback(() => { if (size.w) setView(fit(cafes, size.w, size.h)) }, [cafes, size.w, size.h])
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(fitAll, [sig, size.w > 0])

  const zoomBy = useCallback((d) => setView((v) => {
    const z = Math.min(MAX, Math.max(MIN, v.z + d))
    if (z === v.z) return v
    const { lat, lng } = unproj(v.cx, v.cy, v.z)
    const next = proj(lat, lng, z)
    return { z, cx: next.x, cy: next.y }
  }), [])

  useEffect(() => {
    let lock = false
    const el = box.current
    const onWheel = (e) => { e.preventDefault(); if (lock) return; lock = true; setTimeout(() => { lock = false }, 160); zoomBy(e.deltaY < 0 ? 1 : -1) }
    el.addEventListener('wheel', onWheel, { passive: false })
    return () => el.removeEventListener('wheel', onWheel)
  }, [zoomBy])

  // Centre on the selected café (or zoom in when asked to explore nearby).
  useEffect(() => {
    const c = cafes.find((x) => x.id === (focus?.id ?? selectedId))
    if (!c || !size.w) return
    setView((v) => { const z = focus?.z ?? Math.max(v.z, 13); const p = proj(c.lat, c.lng, z); return { z, cx: p.x, cy: p.y + size.h * 0.12 } })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedId, focus?.n, size.w > 0])

  const x0 = view.cx - size.w / 2, y0 = view.cy - size.h / 2, n = 2 ** view.z
  const tiles = []
  if (size.w) {
    for (let ty = Math.floor(y0 / T); ty <= Math.floor((y0 + size.h) / T); ty++) {
      if (ty < 0 || ty >= n) continue
      for (let tx = Math.floor(x0 / T); tx <= Math.floor((x0 + size.w) / T); tx++) {
        tiles.push(<img key={`${view.z}/${tx}/${ty}`} src={`https://tile.openstreetmap.org/${view.z}/${((tx % n) + n) % n}/${ty}.png`} alt="" draggable={false} style={{ left: tx * T - x0, top: ty * T - y0 }} />)
      }
    }
  }

  const down = (e) => { if (e.button === 0) { drag.current = { x: e.clientX, y: e.clientY }; e.currentTarget.setPointerCapture(e.pointerId) } }
  const move = (e) => {
    if (!drag.current) return
    const dx = e.clientX - drag.current.x, dy = e.clientY - drag.current.y
    drag.current = { x: e.clientX, y: e.clientY }
    setView((v) => ({ ...v, cx: v.cx - dx, cy: v.cy - dy }))
  }

  return (
    <div className="map" ref={box} onPointerDown={down} onPointerMove={move} onPointerUp={() => { drag.current = null }} onDoubleClick={() => zoomBy(1)} role="application" aria-label="Map of cafés. Drag to pan, use the buttons to zoom.">
      <div className="map-tiles">{tiles}</div>
      {size.w > 0 && cafes.map((c) => {
        const p = proj(c.lat, c.lng, view.z), left = p.x - x0, top = p.y - y0
        if (left < -40 || top < -60 || left > size.w + 40 || top > size.h + 40) return null
        return (
          <button key={c.id} className="pin" aria-pressed={c.id === selectedId} aria-label={`${c.name}, rated ${c.rating}`} style={{ left, top }}
            onPointerDown={(e) => e.stopPropagation()} onDoubleClick={(e) => e.stopPropagation()} onClick={() => onSelect(c.id)}>
            {c.rating}
          </button>
        )
      })}
      <div className="mapctl" onPointerDown={(e) => e.stopPropagation()} onDoubleClick={(e) => e.stopPropagation()}>
        <button aria-label="Zoom in" onClick={() => zoomBy(1)}>+</button>
        <button aria-label="Zoom out" onClick={() => zoomBy(-1)}>−</button>
        <button aria-label="Show all cafés" onClick={fitAll}>⤢</button>
      </div>
      <span className="attrib" onPointerDown={(e) => e.stopPropagation()}>
        Café positions are approximate. Map © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap</a> contributors
      </span>
    </div>
  )
}
