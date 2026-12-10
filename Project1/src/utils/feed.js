import { labelOf } from '../data/vibes'

export const SORTS = [
  { id: 'recommended', label: 'Recommended' },
  { id: 'rating', label: 'Top rated' },
  { id: 'reviews', label: 'Most reviewed' },
  { id: 'newest', label: 'Newest first' },
  { id: 'price', label: 'Price: low to high' },
]
const score = (c) => c.rating * Math.log(c.reviews)
const sorters = {
  recommended: (a, b) => score(b) - score(a),
  rating: (a, b) => b.rating - a.rating,
  reviews: (a, b) => b.reviews - a.reviews,
  newest: (a, b) => b.id - a.id,
  price: (a, b) => a.price - b.price || b.rating - a.rating,
}

// Filters combine: every active filter must pass. Selected vibes match if a café has any of them.
export function applyFeed(cafes, { q, cats, minRating, prices, flags, sort, purposes = [], menu = false, maxKm = 0, dist = null }) {
  const term = q.trim().toLowerCase()
  return cafes
    .filter((c) =>
      (!cats.length || cats.some((v) => c.vibes.includes(v))) &&
      c.rating >= minRating &&
      (!prices.length || prices.includes(c.price)) &&
      flags.every((f) => c[f]) &&
      (!purposes.length || purposes.some((v) => c.vibes.includes(v))) &&
      (!menu || c.menu) &&
      (!maxKm || !dist || dist[c.id] <= maxKm) &&
      (!term || `${c.name} ${c.area} ${c.city} ${c.desc} ${c.vibes.map((v) => labelOf[v]).join(' ')}`.toLowerCase().includes(term)))
    .sort(sort === 'distance' && dist ? (a, b) => dist[a.id] - dist[b.id] : sorters[sort] ?? sorters.recommended)
}
