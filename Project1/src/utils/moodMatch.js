// Mock recommendation: weighted keyword matching on sample vibe tags. No AI model is connected.
export const RULES = [
  { words: ['peaceful', 'quiet', 'calm'], vibes: ['study', 'nature', 'minimalist'], why: 'a calm-leaning vibe tag' },
  { words: ['green', 'greenery', 'plants', 'garden', 'nature'], vibes: ['nature'], why: 'a nature tag' },
  { words: ['read', 'book', 'study', 'work', 'laptop'], vibes: ['study'], why: 'a study-friendly tag' },
  { words: ['date', 'romantic'], vibes: ['romantic'], why: 'a romantic tag' },
  { words: ['cozy', 'cosy', 'warm', 'comfortable', 'comfy'], vibes: ['cozy'], why: 'a cozy tag' },
  { words: ['rooftop', 'view', 'sunset'], vibes: ['rooftop'], why: 'a rooftop tag' },
  { words: ['aesthetic', 'pretty', 'photos', 'interior', 'interiors'], vibes: ['aesthetic'], why: 'an aesthetic tag' },
  { words: ['vintage', 'retro', 'old'], vibes: ['vintage'], why: 'a vintage tag' },
  { words: ['korean', 'seoul'], vibes: ['korean'], why: 'a Korean-themed tag' },
  { words: ['pet', 'dog', 'cat'], vibes: ['pet'], why: 'a pet-friendly tag' },
  { words: ['minimal', 'minimalist', 'clean'], vibes: ['minimalist'], why: 'a minimalist tag' },
]
export const BUDGET = ['cheap', 'affordable', 'budget', 'inexpensive']

export function matchCafes(text, cafes) {
  const words = text.toLowerCase().match(/[a-z]+/g) ?? []
  const rules = RULES.filter((r) => r.words.some((w) => words.includes(w)))
  const wantsBudget = words.some((w) => BUDGET.includes(w))
  return cafes
    .map((c) => {
      const reasons = []
      let score = 0
      rules.forEach((r) => { if (r.vibes.some((v) => c.vibes.includes(v))) { score += 2; reasons.push(r.why) } })
      if (wantsBudget && c.price <= 2) { score += 1.5; reasons.push('a lower sample price range') }
      return { cafe: c, score: score ? score + c.rating / 10 : 0, reasons }
    })
    .filter((m) => m.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
}
