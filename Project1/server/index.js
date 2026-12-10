import express from 'express'
import { cafes } from './cafes.js'
import { detailFor } from './details.js'

const app = express()

// GET /api/cafes?city=Thane&vibe=study&q=library
app.get('/api/cafes', (req, res) => {
  const { city, vibe, q } = req.query
  let list = cafes
  if (city && city !== 'All areas') list = list.filter((c) => c.city === city)
  if (vibe) list = list.filter((c) => c.vibes.includes(vibe))
  if (q) {
    const s = String(q).toLowerCase()
    list = list.filter((c) => `${c.name} ${c.area} ${c.city} ${c.vibes.join(' ')}`.toLowerCase().includes(s))
  }
  res.json(list)
})

// GET /api/cafes/:id returns one café with gallery, menu, hours and sample reviews
app.get('/api/cafes/:id', (req, res) => {
  const cafe = cafes.find((c) => c.id === Number(req.params.id))
  if (!cafe) return res.status(404).json({ error: 'Café not found' })
  res.json(detailFor(cafe))
})

app.listen(5000, () => console.log('CafeCompass API running on http://localhost:5000'))
