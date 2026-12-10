import { useEffect, useState } from 'react'

export default function Gallery({ images, name }) {
  const [open, setOpen] = useState(null)
  const go = (d) => setOpen((i) => (i + d + images.length) % images.length)

  useEffect(() => {
    if (open === null) return
    const onKey = (e) => { if (e.key === 'Escape') setOpen(null); if (e.key === 'ArrowRight') go(1); if (e.key === 'ArrowLeft') go(-1) }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open])

  return (
    <>
      <div className="gal">
        {images.map((src, i) => (
          <button key={src + i} className={`gal-item g${i}`} onClick={() => setOpen(i)} aria-label={`Open photo ${i + 1} of ${name}`}>
            <img src={src} alt={`${name}, photo ${i + 1}`} onError={(e) => { e.currentTarget.style.display = 'none' }} />
            {i === images.length - 1 && <span className="gal-more">View all photos</span>}
          </button>
        ))}
      </div>
      {open !== null && (
        <div className="lightbox" role="dialog" aria-modal="true" aria-label={`${name} photos`} onClick={() => setOpen(null)}>
          <img src={images[open]} alt={`${name}, photo ${open + 1}`} onClick={(e) => e.stopPropagation()} />
          <button className="lb-btn lb-close" onClick={() => setOpen(null)} aria-label="Close gallery">✕</button>
          <button className="lb-btn lb-prev" onClick={(e) => { e.stopPropagation(); go(-1) }} aria-label="Previous photo">‹</button>
          <button className="lb-btn lb-next" onClick={(e) => { e.stopPropagation(); go(1) }} aria-label="Next photo">›</button>
          <span className="lb-count">{open + 1} / {images.length}</span>
        </div>
      )}
    </>
  )
}
