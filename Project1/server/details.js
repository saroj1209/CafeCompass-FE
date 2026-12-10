// SAMPLE detail data, generated from each café's tags. Nothing here is a real review, menu or contact.
const p = (id) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=1000&q=70`
const POOL = ['1554118811-1e0d58224f24', '1495474472287-4d71bcdd2085', '1442512595331-e89e73853f31', '1509042239860-f550ce710b93', '1498804103079-a6351b050096', '1514432324607-a09d9b4aefdd', '1572286258217-40142c1c6a70', '1559329007-40df8a9345d8']
const MENU = [
  { category: 'Coffee', items: [['Filter coffee', 140], ['Cappuccino', 180], ['Iced hazelnut latte', 230]] },
  { category: 'Bakes', items: [['Butter croissant', 170], ['Seasonal fruit tart', 260]] },
  { category: 'Plates', items: [['Avocado toast', 290], ['Paneer tikka sandwich', 250]] },
]
const FACTOR = [0, 0.9, 1.1, 1.3]
const TEXT = {
  study: 'Plenty of tables and a calm corner for reading.', nature: 'The plants make the whole place feel fresh.',
  aesthetic: 'Every corner is photogenic, and the cups are lovely.', cozy: 'Warm lighting and comfortable seats.',
  korean: 'The desserts look as good as they taste.', vintage: 'Old-world decor with real character.',
  rooftop: 'Best at sunset, so go a little early.', romantic: 'Soft lights made it a lovely date spot.',
  minimalist: 'Clean, uncluttered and full of daylight.', pet: 'Staff were lovely with our dog.',
}
const THEME = { study: 'Seating for long stays', nature: 'Greenery and plants', aesthetic: 'Photogenic interiors', cozy: 'Warm, comfortable corners', korean: 'Dessert-focused menu', vintage: 'Character and decor', rooftop: 'Open-air views', romantic: 'Soft lighting', minimalist: 'Clean, bright space', pet: 'Pet-friendly seating' }
const NAMES = ['Aarav', 'Meera', 'Rohan', 'Isha', 'Kabir', 'Anaya', 'Vihaan', 'Tara']

export function detailFor(c) {
  const at = (n) => p(POOL[(c.id + n) % POOL.length])
  const f = FACTOR[c.price]
  const reviews = [0, 1, 2].map((i) => ({
    id: i, name: NAMES[(c.id + i) % 8], text: TEXT[c.vibes[i % c.vibes.length]],
    rating: Math.max(3.5, Math.min(5, Math.round((c.rating + (i - 1) * 0.3) * 2) / 2)),
  }))
  return {
    ...c,
    images: [c.img.replace('w=800', 'w=1000'), at(1), at(2), at(3)],
    address: `${c.area}, ${c.city}, Maharashtra (approximate)`,
    hoursTable: [['Monday to Friday', '8:00 am to 10:30 pm'], ['Saturday and Sunday', '8:00 am to 11:30 pm']],
    phone: 'Not listed yet', instagram: null,
    menuSections: c.menu ? MENU.map((s) => ({ category: s.category, items: s.items.map(([name, price]) => ({ name, price: Math.round((price * f) / 10) * 10 })) })) : [],
    menuImages: c.menu ? [at(4), at(5)] : [],
    reviewList: reviews,
    insights: {
      themes: c.vibes.map((v) => THEME[v]),
      watchouts: [c.price === 3 ? 'Priced above the sample average' : 'Can be busy at peak hours', ...(c.vibes.includes('rooftop') ? ['Weather dependent'] : [])],
    },
    noise: null, studyVerified: null,
  }
}
