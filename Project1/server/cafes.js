// SAMPLE DATA: names, ratings, tags and locations are invented, not live listings.
const p = (id) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=800&q=70`
// flags: t = trending, n = newly opened, g = hidden gem. price: 1 to 3
const c = (id, name, area, city, vibes, rating, reviews, price, img, desc, flags, h) =>
  ({ id, name, area, city, vibes, rating, reviews, price, img: p(img), desc, h, trending: flags.includes('t'), isNew: flags.includes('n'), gem: flags.includes('g') })

const raw = [
  c(1, 'Kopi & Kiln', 'Kalyan West', 'Kalyan', ['aesthetic', 'minimalist'], 4.6, 212, 2, '1554118811-1e0d58224f24', 'Hand-thrown cups, pale oak tables and a pour-over bar by the window.', 't', 280),
  c(2, 'The Fern Room', 'Thane West', 'Thane', ['nature', 'study', 'cozy'], 4.5, 148, 2, '1493857671505-72967e2e2760', 'A greenhouse-style café where hanging ferns shade quiet work tables.', 'g', 230),
  c(3, 'Seoul Stove', 'Bandra West', 'Mumbai', ['korean', 'aesthetic', 'romantic'], 4.7, 389, 3, '1525610553991-2bede1a236e2', 'Soft-lit dessert café known for bingsu and cream-top lattes.', 't', 340),
  c(4, 'Parchment & Pour', 'Kala Ghoda', 'Mumbai', ['vintage', 'study', 'cozy'], 4.4, 264, 3, '1445116572660-236099ec97a0', 'Old typewriters, leather armchairs and a slow-brewed filter menu.', '', 250),
  c(5, 'Terrace No. 9', 'Powai', 'Mumbai', ['rooftop', 'romantic', 'aesthetic'], 4.5, 301, 3, '1517248135467-4c7edcad34c4', 'Lake-view rooftop with string lights, best at golden hour.', 't', 300),
  c(6, 'Plain Grounds', 'Naupada', 'Thane', ['minimalist', 'study'], 4.3, 41, 2, '1559925393-8be0ec4767c8', 'Bare concrete, soft daylight and a long shared table.', 'n', 220),
  c(7, 'Paws & Pistachio', 'Kalyan West', 'Kalyan', ['pet', 'aesthetic', 'cozy'], 4.4, 37, 2, '1511920170033-f8396924c348', 'Pistachio-green walls, a dog-friendly patio and a well-fed café cat.', 'n', 320),
  c(8, 'Grain & Gramophone', 'Charai', 'Thane', ['vintage', 'cozy', 'aesthetic'], 4.6, 96, 2, '1521017432531-fbd92d768814', 'Vinyl on the turntable, brass fixtures and an old-bakery menu.', 'g', 260),
  c(9, 'Moss Cup', 'Kalyan East', 'Kalyan', ['nature', 'minimalist', 'cozy'], 4.5, 72, 1, '1501339847302-ac426a4a7cbb', 'A tiny garden café tucked behind a lane of old trees.', 'gn', 210),
  c(10, 'Slow Brew Library', 'Kalyan West', 'Kalyan', ['study', 'minimalist', 'cozy'], 4.7, 203, 2, '1463797221720-6b07e6426c24', 'Shelves of paperbacks, reading lamps and a quiet-corner rule.', 't', 290),
  c(11, 'Chai & Chalk', 'Colaba', 'Mumbai', ['vintage', 'pet', 'cozy'], 4.5, 88, 1, '1453614512568-c4024d13c247', 'Chalkboard walls, Irani-style chai and a resident golden retriever.', 'g', 240),
  c(12, 'Daisy Lane', 'Hiranandani', 'Thane', ['nature', 'pet', 'romantic'], 4.2, 29, 2, '1507133750040-4a8f57021571', 'Wildflower-filled courtyard with treats for four-legged guests.', 'n', 270),
]

// Area-level coordinates (approximate, illustrative). Real cafés would carry their own lat/lng.
const AREA = {
  'Kalyan West': [19.2437, 73.1295], 'Kalyan East': [19.2403, 73.143], 'Thane West': [19.2183, 72.9781],
  'Naupada': [19.1897, 72.9708], 'Charai': [19.1935, 72.979], 'Hiranandani': [19.261, 72.969],
  'Bandra West': [19.0596, 72.8295], 'Kala Ghoda': [18.9285, 72.8328], 'Powai': [19.1176, 72.906], 'Colaba': [18.9067, 72.8147],
}
export const cafes = raw.map((c) => {
  const [lat, lng] = AREA[c.area]
  const j = ((c.id % 4) - 1.5) * 0.0009
  return { ...c, lat: lat + j, lng: lng - j, menu: c.id !== 9, hours: '8:00 am to 10:30 pm (sample)', source: 'Sample data (prototype)', updated: '2026-12-01' }
})
