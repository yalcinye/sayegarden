import { extras, stones } from './products.js'

// Toprak ve Bakım kategorisi: bitkiden bağımsız da satın alınabilen ürünler (/toprak-ve-bakim).
// Yeni ürün eklemek için listeye bir satır yazmak yeter. Fiyatlar geçicidir (₺).
// options: aynı ürünün boyları. Her boyun kendi kodu (id) sepette ayrı satır olur; kodları sonradan değiştirmeyin.
// keys: aramada bulunması için ek kelimeler.
// art: components/AccessoryArt.jsx içindeki çizim.
// Böcek ilacı eklemeyin: bitki koruma ürünlerinin internetten satışı ve tanıtımı yasaktır.
const PRICE = 100
const extra = (id) => extras.find((e) => e.id === id)
const stone = (id) => stones.find((s) => s.id === id)
const COVER = 'Üst örtü olarak yaklaşık altı Orta ya da üç Büyük saksıya yeter.'

export const groups = [
  { id: 'toprak', title: 'Toprak', text: 'Saksılarımızda kullandığımız karışım, üç ayrı boyda.' },
  { id: 'tas', title: 'Taşlar', text: 'Toprağın üstünü örter, nemini korur, saksıyı tamamlar.' },
  { id: 'bakim', title: 'Besin ve yaprak bakımı', text: 'Yaprakları temiz, büyümesi dengeli kalsın.' },
]

export const accessories = [
  {
    slug: 'saye-plant-ozel-topragi', group: 'toprak', name: 'Saye Plant Özel Toprağı', art: 'toprak', keys: 'toprak harç aksesuar',
    text: 'Kendi kendini sulayan saksılarımızın içindeki karışım. Suyu fitilden köklere iyi taşır, köklerin hava almasına izin verir.',
    tips: ['Saksı değiştirirken ya da eksilen toprağı tamamlarken kullanın.', 'En uygun dönem mart–mayıs arasıdır.', 'Açılan paketin ağzını kapatıp kuru ve serin bir yerde saklayın.'],
    options: [
      { id: 'toprak-5', label: '5 litre', liters: 5, price: PRICE, fits: 'Yaklaşık bir Orta Saye saksısına yeter.' },
      { id: 'toprak-10', label: '10 litre', liters: 10, price: PRICE, fits: 'Yaklaşık iki Orta Saye saksısına yeter.' },
      { id: 'toprak-20', label: '20 litre', liters: 20, price: PRICE, fits: 'Yaklaşık bir Büyük ve bir Orta Saye saksısına yeter.' },
    ],
  },
  {
    slug: 'pomza-tasi', group: 'tas', name: 'Pomza Taşı', art: 'tas', keys: 'volkanik çakıl drenaj taşlar aksesuar', hex: stone('pomza').hex,
    text: 'Gözenekli ve hafif. Saksının en altında drenaj katı, toprağın üstünde örtü olur.',
    tips: ['Drenaj için iç saksının en altına bir kat serin.', 'Dikimden sonra toprağın üstünü iki santim kadar örtün.', 'Su haznesinin içine koymayın.'],
    options: [{ id: 'pomza-5', label: '5 litre', liters: 5, price: PRICE, fits: COVER }],
  },
  {
    slug: 'beyaz-dolomit', group: 'tas', name: 'Beyaz Dolomit', art: 'tas', keys: 'beyaz taşlar dekoratif çakıl aksesuar', hex: stone('dolomit-beyaz').hex,
    text: 'Parlak beyaz, pürüzsüz taşlar. Koyu yeşil yaprakları ve koyu saksıları öne çıkarır.',
    tips: ['Kullanmadan önce suyla durulayın, tozu gitsin.', 'Toprağın üstünü iki santim kadar örtün.', 'Yalnızca üste serin; toprağa karıştırmayın.'],
    options: [{ id: 'dolomit-beyaz-5', label: '5 litre', liters: 5, price: PRICE, fits: COVER }],
  },
  {
    slug: 'antrasit-dolomit', group: 'tas', name: 'Antrasit Dolomit', art: 'tas', keys: 'antrasit siyah gri taşlar dekoratif çakıl aksesuar', hex: stone('dolomit-antrasit').hex,
    text: 'Koyu gri, modern. Açık renk saksılarla güçlü bir karşıtlık kurar.',
    tips: ['Kullanmadan önce suyla durulayın, tozu gitsin.', 'Toprağın üstünü iki santim kadar örtün.', 'Yalnızca üste serin; toprağa karıştırmayın.'],
    options: [{ id: 'dolomit-antrasit-5', label: '5 litre', liters: 5, price: PRICE, fits: COVER }],
  },
  {
    slug: 'bitki-besini', group: 'bakim', name: 'Bitki Besini', art: 'besin', keys: 'gübre sıvı besin vitamin aksesuar',
    text: 'Sıvı besin. Mart ile eylül arasında iki ayda bir, suyla karıştırıp hazneye dökün.',
    tips: ['Yeni gelen bitkiye ilk 3 ay vermeyin; toprağında besin vardır.', 'İlk yıl etiketteki dozun dörtte biri, sonra yarısı yeter.', 'Önce bir şişede suyla karıştırın; hazneye doğrudan konsantre besin dökmeyin.'],
    options: [{ id: 'besin', label: 'Tek boy', price: extra('besin').price }],
  },
  {
    slug: 'yaprak-bakim-seti', group: 'bakim', name: 'Yaprak Bakım Seti', art: 'set', keys: 'bez sprey püskürtme fırça aksesuar',
    text: 'Yaprak bezi, püskürtme şişesi, fırça ve kontrol kartı bir arada.',
    tips: ['Geniş yaprakları ayda bir nemli bezle, alttan destekleyerek silin.', 'İnce ve tüylü yapraklarda fırçayı kullanın.', 'Kontrol kartıyla yaprak altlarına da bakın.'],
    options: [{ id: 'bakim-seti', label: 'Tek boy', price: extra('bakim-seti').price }],
  },
]

const byId = new Map(accessories.flatMap((a) => a.options.map((o) => [o.id, { ...o, item: a }])))
export const accessoryOption = (id) => byId.get(id)
