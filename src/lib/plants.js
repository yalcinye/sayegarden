import { careGuides } from '../data/careGuides.js'

export const lower = (v) => (v || '').toLocaleLowerCase('tr-TR')
// Türkçe harfleri sadeleştirir: aramada "pasa kilici" yazınca Paşa Kılıcı bulunur.
export const plain = (v) => lower(v).normalize('NFD').replace(/\p{M}/gu, '').replace(/ı/g, 'i')
export const slugify = (v) => plain(v).replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')

// "Yucca 2'li (Orta)" ile "Yucca 2'li (Büyük)" aynı ürünün iki boyudur.
export const family = (p) => p.name.replace(/\s*\((Orta|Büyük)\)$/, '')
// "Yucca Tekli", "Yucca 2'li" ve "Yucca 3'lü" aynı bitkidir.
export const plantName = (p) => family(p).replace(/\s+(Tekli|\d+['’]?l[iıuü])$/i, '')
export const careUrl = (p) => `/bakim/${slugify(plantName(p))}`

const latinKey = (p) => (p.latin || '').trim().toLowerCase().replace(/’|‘/g, "'")
export const guideFor = (p) => careGuides[latinKey(p)]

// Bakım Kütüphanesi: yayındaki ürünlerden her bitki için tek sayfa çıkarır.
export function toPlants(products) {
  const bySlug = new Map()
  for (const p of products) {
    const slug = slugify(plantName(p))
    if (!bySlug.has(slug)) bySlug.set(slug, { slug, name: plantName(p), latin: p.latin, guide: guideFor(p), first: p, products: [] })
    bySlug.get(slug).products.push(p)
  }
  return [...bySlug.values()].sort((a, b) => a.name.localeCompare(b.name, 'tr'))
}

// "Işık ihtiyacı" alanından (ör. "Az ışık – parlak") uygun ışık seviyelerini çıkarır.
export function lightLevels(light) {
  const t = lower(light)
  const found = [/(^|[^a-zçğıöşü])az([^a-zçğıöşü]|$)|loş|gölge/.test(t), /orta/.test(t), /parlak|direkt|güneş|aydınlık/.test(t)]
  if (found[0] && found[2]) found[1] = true
  return found
}

export function lightText(p) {
  if (p.lightInfo) return p.lightInfo
  if (!p.light) return ''
  const t = lower(p.light)
  const [low, , bright] = lightLevels(p.light)
  const tips = []
  if (low) tips.push('Loş köşelerde ve kuzey cepheli odalarda da sağlıklı kalır.')
  if (bright) tips.push(/direkt/.test(t) ? 'Pencere önünü sever; günde birkaç saat doğrudan güneş almasında sakınca yoktur.' : 'Aydınlık, pencereye yakın bir noktada en iyi hâline ulaşır; öğle güneşinin yapraklara doğrudan vurmasından kaçının.')
  if (!low && !bright) tips.push('Pencereden bir iki metre uzakta, aydınlık bir odada mutlu olur.')
  return `${p.name} için ideal ışık: ${t}. ${tips.join(' ')}`
}
