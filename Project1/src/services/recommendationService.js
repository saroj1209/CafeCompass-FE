import { RULES, BUDGET } from '../utils/moodMatch'
import { labelOf } from '../data/vibes'
import { km } from '../utils/geo'

// MOCK recommendation engine: weighted matching on sample vibe tags. No AI model is connected.
// To use a real service later, replace the body of getRecommendations with
// fetch('/api/recommendations', { method: 'POST', body: JSON.stringify({ prefs, origin }) }) and keep the same return shape.
const MOODS = { calm: ['nature', 'minimalist', 'study'], cozy: ['cozy', 'vintage'], lively: ['rooftop', 'aesthetic', 'korean', 'pet'], romantic: ['romantic', 'rooftop'], creative: ['aesthetic', 'vintage', 'korean'] }
const PURPOSES = { study: ['study'], read: ['study', 'cozy'], work: ['study', 'minimalist'], date: ['romantic', 'rooftop'], friends: ['aesthetic', 'pet', 'rooftop', 'korean'] }
const CALM_TAGS = ['study', 'nature', 'minimalist'], LIVELY_TAGS = ['rooftop', 'aesthetic', 'korean', 'pet']
const WEIGHT = { mood: 1.5, purpose: 2, ambience: 2.5, text: 2 }
const wait = (ms) => new Promise((r) => setTimeout(r, ms))

function scoreCafe(c, p, origin, words) {
  const reasons = [], drawbacks = [], matched = new Set()
  let score = 0
  const hit = (vibes, weight, why) => {
    const m = vibes.filter((v) => c.vibes.includes(v))
    if (!m.length) return
    score += weight * m.length
    m.forEach((v) => matched.add(v))
    reasons.push(`${why}: ${m.map((v) => labelOf[v]).join(', ')}`)
  }
  p.moods.forEach((m) => hit(MOODS[m], WEIGHT.mood, `Fits your ${m} mood`))
  p.purposes.forEach((x) => hit(PURPOSES[x], WEIGHT.purpose, `Tagged for ${x === 'friends' ? 'hanging out' : x}`))
  hit(p.ambience, WEIGHT.ambience, 'Has the ambience you picked')
  RULES.filter((r) => r.words.some((w) => words.includes(w))).forEach((r) => hit(r.vibes, WEIGHT.text, 'From your description'))

  if (p.noise === 'quiet' || p.noise === 'lively') {
    const tags = p.noise === 'quiet' ? CALM_TAGS : LIVELY_TAGS
    if (tags.some((v) => c.vibes.includes(v))) { score += 1; reasons.push(`${p.noise === 'quiet' ? 'Calm' : 'Lively'}-leaning tags (noise level is not verified)`) }
  }
  if (p.noise) drawbacks.push('Noise level has not been verified for this café')

  const cap = p.budget || (words.some((w) => BUDGET.includes(w)) ? 2 : 0)
  if (cap) {
    if (c.price <= cap) { score += 1; reasons.push(`Within your budget (${'₹'.repeat(c.price)})`) }
    else { score -= 3; drawbacks.push(`Priced above your budget (${'₹'.repeat(c.price)})`) }
  }
  let distanceKm = null
  if (origin) {
    distanceKm = km(origin, c)
    if (p.maxKm && distanceKm > p.maxKm) return null
    if (p.maxKm) { score += 1 + (1 - distanceKm / p.maxKm); reasons.push(`About ${distanceKm.toFixed(1)} km away`) }
  }
  if (score <= 0) return null
  score += (c.rating - 4) * 1.5
  if (c.vibes.includes('rooftop')) drawbacks.push('Open-air seating, so weather dependent (sample note)')
  if (!c.menu) drawbacks.push('Menu not listed yet')
  if (c.rating < 4.4) drawbacks.push('Rated lower than most sample cafés')
  return { cafe: c, score, matched: [...matched].map((v) => labelOf[v]), reasons, drawbacks, distanceKm }
}

export async function getRecommendations(prefs, cafes, origin = null) {
  await wait(700)
  const words = (prefs.text.toLowerCase().match(/[a-z]+/g)) ?? []
  const ranked = cafes.map((c) => scoreCafe(c, prefs, origin, words)).filter(Boolean).sort((a, b) => b.score - a.score).slice(0, 6)
  // Levels are relative to the best match for this search.
  const top = ranked[0]?.score ?? 1
  return ranked.map((r) => ({ ...r, level: r.score >= top * 0.85 ? 'Strong match' : r.score >= top * 0.6 ? 'Good match' : 'Partial match' }))
}
