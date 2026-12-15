import { accessories } from '../data/accessories.js'

// "Kaç litre lazım?" hesabı. Litreler iç saksının 3B modeldeki ölçülerinden bulundu (bkz. lib/plant3d.js) ve
// data/accessories.js içindeki "kaç saksıya yeter" yazılarıyla aynıdır. Biri değişirse öteki de değişmeli.
// soil: boş saksıyı dolduran toprak, stone: üstü iki santim örten taş (litre)
export const SAYE = { Orta: { soil: 5, stone: 0.8 }, Büyük: { soil: 12, stone: 1.5 } }
export const LIMITS = { d: [8, 80], h: [8, 80] }

// Başka saksı: ağız çapı ve yükseklik (cm). Çoğu saksı aşağı doğru daralır ve ağzına kadar doldurulmaz.
const other = (d, h) => {
  const area = (Math.PI * d * d) / 4
  return { soil: (area * h * 0.75) / 1000, stone: (area * 2 * 0.9) / 1000 }
}

export function litersFor({ kind, orta, buyuk, d, h, count }) {
  if (kind === 'saye') return { soil: orta * SAYE.Orta.soil + buyuk * SAYE.Büyük.soil, stone: orta * SAYE.Orta.stone + buyuk * SAYE.Büyük.stone }
  const one = other(d, h)
  return { soil: one.soil * count, stone: one.stone * count }
}

// Gereken litreyi karşılayan en uygun fiyatlı paketler; eşitlikte artanı, sonra paket sayısı az olan.
export function packsFor(slug, liters) {
  const options = accessories.find((a) => a.slug === slug).options
  const need = Math.ceil(liters - 0.05)
  if (need <= 0) return []
  const better = (a, b) => !b || a.price - b.price < 0 || (a.price === b.price && (a.total < b.total || (a.total === b.total && a.n < b.n)))
  const best = [{ price: 0, total: 0, n: 0, picked: {} }] // best[l]: en az l litre için en iyi seçim
  for (let l = 1; l <= need; l++) {
    for (const o of options) {
      const from = best[Math.max(0, l - o.liters)]
      const next = { price: from.price + o.price, total: from.total + o.liters, n: from.n + 1, picked: { ...from.picked, [o.id]: (from.picked[o.id] || 0) + 1 } }
      if (better(next, best[l])) best[l] = next
    }
  }
  return options.filter((o) => best[need].picked[o.id]).map((option) => ({ option, qty: best[need].picked[option.id] })).reverse()
}
