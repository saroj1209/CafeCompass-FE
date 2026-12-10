const p = (id) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=420&q=70`
export const VIBES = [
  { id: 'aesthetic', label: 'Aesthetic', img: p('1554118811-1e0d58224f24'), color: '#e1c4aa' },
  { id: 'cozy', label: 'Cozy', img: p('1442512595331-e89e73853f31'), color: '#d9b9a4' },
  { id: 'nature', label: 'Nature-inspired', img: p('1493857671505-72967e2e2760'), color: '#c3cfb5' },
  { id: 'study', label: 'Study-friendly', img: p('1463797221720-6b07e6426c24'), color: '#e3d3b6' },
  { id: 'korean', label: 'Korean-themed', img: p('1525610553991-2bede1a236e2'), color: '#e3c8b8' },
  { id: 'vintage', label: 'Vintage', img: p('1445116572660-236099ec97a0'), color: '#cdbfa6' },
  { id: 'rooftop', label: 'Rooftop', img: p('1517248135467-4c7edcad34c4'), color: '#d6c3b0' },
  { id: 'romantic', label: 'Romantic', img: p('1507133750040-4a8f57021571'), color: '#dcbcae' },
  { id: 'minimalist', label: 'Minimalist', img: p('1559925393-8be0ec4767c8'), color: '#dcd2c2' },
  { id: 'pet', label: 'Pet-friendly', img: p('1511920170033-f8396924c348'), color: '#d1d8c3' },
]
export const labelOf = Object.fromEntries(VIBES.map((v) => [v.id, v.label]))
