// Görseller Unsplash'ten çiçek fotoğraflarıdır (Unsplash Lisansı: ücretsiz ticari kullanım, atıf zorunlu değil).
// Her anahtar sabit bir fotoğrafa bağlıdır. Kendi görsellerine geçmek için bu tabloyu ya da img() fonksiyonunu değiştir.
const photos = {
  'hero': '1487530811176-3780de880c2d',
  // Ana sayfa bölümleri (bitki fotoğrafları)
  'home-hero': '1618220179428-22790b461013',
  'shade-room': '1731486380883-aa06f51012e3',
  'shade': '1641981300244-ce9de1649442',
  'care': '1736844867059-fc66466c67f9',
  'pet': '1630565945904-7e4220cadd0e',
  'size-orta': '1747641567564-e318a88cf1b0',
  'size-buyuk': '1721908406342-b216fb7a0d0f',
  'size-hepsi': '1604762524889-3e2fcc145683',
  'gift': '1687858001773-d58b6cec5bdf',
  'zeytin-yaprakli-fikus': '1554494583-c4e1649bfe71',
  'zeytin-yaprakli-fikus-2': '1586968295564-92fd7572718b',
  'zeytin-yaprakli-fikus-3': '1587316830148-c9b01df2da38',
  'pasa-kilici': '1559563362-c667ba5f5480',
  'pasa-kilici-2': '1530906622963-8a60586a49c7',
  'pasa-kilici-3': '1518621736915-f3b1c41bfd00',
  'zamia': '1511201173873-c327e63eb6c4',
  'zamia-2': '1589832331026-62c755f29214',
  'zamia-3': '1575178094668-132dc931ad35',
  'kalathea-orbifolia': '1610397648930-477b8c7f0943',
  'kalathea-orbifolia-2': '1599463740831-a5015ef7b65a',
  'kalathea-orbifolia-3': '1582862058398-c157c8424b54',
  'devetabani': '1470509037663-253afd7f0f51',
  'devetabani-2': '1598920710727-e6c74781538c',
  'devetabani-3': '1548291616-bfccc8db731d',
  'barbunya-pilea': '1523694576729-dc99e9c0f9b4',
  'barbunya-pilea-2': '1508808703020-ef18109db02f',
  'barbunya-pilea-3': '1561181286-d3fee7d55364',
  'altin-pothos': '1566146991394-b09a95e80d17',
  'altin-pothos-2': '1560717789-0ac7c58ac90a',
  'altin-pothos-3': '1592339078319-1f8cc9d67888',
  'cennet-kusu': '1505129013025-ecf8f0168373',
  'cennet-kusu-2': '1528907298109-e64971adc8e5',
  'cennet-kusu-3': '1533907650686-70576141c030',
  'boston-egrelti': '1445510491599-c391e8046a68',
  'boston-egrelti-2': '1611625105602-42ee06be977e',
  'boston-egrelti-3': '1499002238440-d264edd596ec',
  'kauçuk': '1561181226-e8a7edd504c6',
  'kauçuk-2': '1488928741225-2aaf732c96cc',
  'kauçuk-3': '1525898939552-346875c89d92',
  'orkide-beyaz': '1542407242725-7d7f3d865665',
  'orkide-beyaz-2': '1583846712268-a77d97b7fd68',
  'orkide-beyaz-3': '1516477266610-9e4c763da721',
  'peperomia-karpuz': '1563730031910-60f14687e33a',
  'peperomia-karpuz-2': '1560583035-6d14e41fac5f',
  'peperomia-karpuz-3': '1539622230226-3d4eb483b3f2',
}
export const img = (key, w = 800, h = 1000) =>
  `https://images.unsplash.com/photo-${photos[key] ?? photos.hero}?w=${w}&h=${h}&fit=crop&auto=format&q=80`

// Kendi fotoğrafı henüz yüklenmemiş ürünler için geçici Unsplash fotoğrafları (anahtar: ürünün slug'ı).
// Admin panelinden fotoğraf yüklenince otomatik olarak devre dışı kalır.
const tempPhotos = {
  'deve-tabani-orta': '1653404809389-f370ea4310dd',
  'deve-tabani-buyuk': '1637967885705-a60e3fea266d',
  'pasa-kilici-orta': '1599009944997-3544a939813c',
  'zamia-orta': '1632207691143-643e2a9a9361',
  'seflera-orta': '1747641567564-e318a88cf1b0',
  'seflera-buyuk': '1736844867059-fc66466c67f9',
  'areka-palmiyesi-orta': '1598531403144-43fdb36c9ae8',
  'areka-palmiyesi-buyuk': '1630565945904-7e4220cadd0e',
  'baris-cicegi-orta': '1687858001773-d58b6cec5bdf',
  'yucca-tekli-orta': '1648650178764-ee8b31b9cfb7',
  'yucca-2-li-orta': '1731486380883-aa06f51012e3',
  'yucca-2-li-buyuk': '1731486380883-aa06f51012e3',
  'yucca-3-lu-buyuk': '1585738876562-7d008f53022a',
  'dracaena-marginata-tekli-orta': '1717865352900-1df8184b811e',
  'dracaena-marginata-2-li-orta': '1641981300244-ce9de1649442',
  'dracaena-marginata-2-li-buyuk': '1641981300244-ce9de1649442',
  'dracaena-marginata-3-lu-buyuk': '1641981300244-ce9de1649442',
  'potos-sarmasigi-orta': '1598880940080-ff9a29891b85',
  'starlice-2-li-orta': '1629984618634-de2a311c078f',
  'starlice-2-li-buyuk': '1558100966-17c28d5bee4e',
  'fil-kulagi-buyuk': '1617778611332-49f79abf4c36',
  'keman-yaprakli-kaucuk-tekli-orta': '1721908419050-756c1f2dbeea',
  'keman-yaprakli-kaucuk-2-li-buyuk': '1721908406342-b216fb7a0d0f',
  'pachira-para-agaci-orta': '1778472259927-74bab16a5a71',
}
// Wikimedia Commons fotoğrafları (CC BY-SA 4.0): fotoğrafçının adı ürün sayfasında gösterilmek zorundadır.
const compacta = (path, n) => {
  const name = `Dracaena_fragrans_%27Compacta%27_-_%D0%91%D0%BE%D1%82%D0%B0%D0%BD%D0%B8%D1%87%D0%BA%D0%B0_%D0%B3%D1%80%D0%B0%D0%B4%D0%B8%D0%BD%D0%B0_%D0%A1%D0%BA%D0%BE%D0%BF%D1%98%D0%B5_%28${n}%29.jpg`
  return {
    url: `https://thumb.wikimedia.org/wikipedia/commons/thumb/${path}/${name}/960px-${name}`,
    credit: { author: 'Dandarmkd', source: `https://commons.wikimedia.org/wiki/File:${name}`, license: 'CC BY-SA 4.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/deed.tr' },
  }
}
const creditedPhotos = {
  'dracaena-compacta-2-li-orta': compacta('c/cb', 1),
  'dracaena-compacta-3-lu-buyuk': compacta('e/e0', 2),
}
export const tempPhoto = (slug) =>
  creditedPhotos[slug] ?? (tempPhotos[slug] && { url: `https://images.unsplash.com/photo-${tempPhotos[slug]}?w=800&h=1000&fit=crop&auto=format&q=80` })

export const potColors = [
  { id: 'kum', name: 'Kum', hex: '#E3D5BC' },
  { id: 'kil', name: 'Kil', hex: '#C2683F' },
  { id: 'gece', name: 'Gece', hex: '#2B2D2A' },
  { id: 'adacayi', name: 'Adaçayı', hex: '#9DAE94' },
  { id: 'bazalt', name: 'Bazalt Gri', hex: '#5A5D60' },
]

// Tüm ürünlerde seçilebilen ahşap standlar. Fiyatlar geçicidir (₺).
export const stands = [
  { id: 'ceviz', name: 'Ceviz', hex: '#6B4429' },
  { id: 'mese', name: 'Meşe', hex: '#C69C6D' },
  { id: 'siyah', name: 'Siyah', hex: '#232323' },
]
// Stand saksıyı yerden bu kadar kaldırır (saksının tabanı ile zemin arası, cm). 3B model ve çizimler buna göre.
export const STAND_LIFT_CM = 15
const STAND_PRICES = { Orta: 100, Büyük: 100 }
export const standPrice = (stand, size) => (stands.some((s) => s.id === stand) ? STAND_PRICES[size] ?? STAND_PRICES.Orta : 0)

// Saksıda toprağın üstüne serilen dekoratif taşlar. Fiyat geçicidir (₺).
export const stones = [
  { id: 'pomza', name: 'Pomza taşı', note: 'Kırmızımsı kahve, gözenekli', hex: '#7B4A3A' },
  { id: 'dolomit-beyaz', name: 'Beyaz dolomit', note: 'Parlak beyaz, pürüzsüz', hex: '#EEEBE4' },
  { id: 'dolomit-antrasit', name: 'Antrasit dolomit', note: 'Koyu gri, modern', hex: '#45474B' },
]
const STONE_PRICE = 100
export const stonePrice = (stone) => (stones.some((s) => s.id === stone) ? STONE_PRICE : 0)

// Bitkiyle birlikte sunulan ek ürünler. Fiyatlar geçicidir (₺).
// Böcek ilacı eklemeyin: bitki koruma ürünlerinin internetten satışı ve tanıtımı yasaktır.
export const extras = [
  { id: 'besin', name: 'Bitki besini', note: 'Her bitki için 1 adet', price: 100 },
  { id: 'bakim-seti', name: 'Yaprak Bakım Seti', note: 'Yaprak bezi, püskürtme şişesi, fırça ve kontrol kartı', price: 100 },
]
export const extrasPrice = (ids = []) => extras.reduce((s, e) => s + (ids.includes(e.id) ? e.price : 0), 0)

// Hediye kartı tasarımları ve tutarları (₺). Tutarlar geçicidir.
export const giftDesigns = [
  { id: 'orman', name: 'Orman', bg: '#1F3529', fg: '#FBF8F2' },
  { id: 'keten', name: 'Keten', bg: '#E9E0CE', fg: '#1F3529' },
  { id: 'adacayi', name: 'Adaçayı', bg: '#C3CFBC', fg: '#1F3529' },
  { id: 'kil', name: 'Kil', bg: '#8F4A2E', fg: '#FBF8F2' },
]
export const giftValues = [500, 1000, 1500, 2000, 3000, 5000]

// Satıştaki saksı boyları.
export const sizes = ['Orta', 'Büyük']

export const categories = [
  { id: 'kolay', name: 'Bakımı Kolay' },
  { id: 'az-isik', name: 'Az Işığa Uygun' },
  { id: 'evcil-dostu', name: 'Evcil Hayvan Dostu' },
  { id: 'buyuk', name: 'Büyük Bitkiler' },
  { id: 'hediye', name: 'Hediyelik' },
]

export const products = [
  { id: 1, slug: 'zeytin-yaprakli-fikus', name: 'Zeytin Yapraklı Fikus', latin: 'Ficus lyrata', price: 1290, size: 'Orta', light: 'Parlak dolaylı', water: 'Haftada bir göz at', categories: ['buyuk'], badge: 'Çok Satan', blurb: 'Geniş, parlak yapraklarıyla salonun odak noktası olur.' },
  { id: 2, slug: 'pasa-kilici', name: 'Paşa Kılıcı', latin: 'Dracaena trifasciata', price: 690, size: 'Küçük', light: 'Az ışık – parlak', water: 'İki haftada bir', categories: ['kolay', 'az-isik'], badge: 'Yeni Başlayan', blurb: 'Neredeyse unutulmayı sever; yatak odası için ideal.' },
  { id: 3, slug: 'zamia', name: 'Zamia', latin: 'Zamioculcas zamiifolia', price: 790, size: 'Küçük', light: 'Az ışık', water: 'İki haftada bir', categories: ['kolay', 'az-isik', 'hediye'], blurb: 'Kuzey cepheli odalarda bile parlak yeşil kalır.' },
  { id: 4, slug: 'kalathea-orbifolia', name: 'Kalathea Orbifolia', latin: 'Goeppertia orbifolia', price: 940, size: 'Orta', light: 'Orta dolaylı', water: 'Toprağı nemli tut', categories: ['evcil-dostu'], blurb: 'Çizgili yuvarlak yaprakları akşam olunca kapanır.' },
  { id: 5, slug: 'devetabani', name: 'Devetabanı', latin: 'Monstera deliciosa', price: 1490, size: 'Büyük', light: 'Parlak dolaylı', water: 'Haftada bir göz at', categories: ['buyuk', 'kolay'], badge: 'Çok Satan', blurb: 'Yırtık yaprakları her yeni sürgünle büyür.' },
  { id: 6, slug: 'barbunya-pilea', name: 'Para Çiçeği', latin: 'Pilea peperomioides', price: 490, size: 'Küçük', light: 'Parlak dolaylı', water: 'Haftada bir', categories: ['evcil-dostu', 'hediye'], blurb: 'Para gibi yuvarlak yapraklar, kolayca yavru verir.' },
  { id: 7, slug: 'altin-pothos', name: 'Altın Sarmaşık', latin: 'Epipremnum aureum', price: 450, size: 'Küçük', light: 'Az ışık – orta', water: 'Haftada bir', categories: ['kolay', 'az-isik'], blurb: 'Raftan sarkan, hızla uzayan en affedici bitki.' },
  { id: 8, slug: 'cennet-kusu', name: 'Cennet Kuşu', latin: 'Strelitzia nicolai', price: 1890, size: 'Büyük', light: 'Parlak, biraz direkt', water: 'Haftada bir', categories: ['buyuk'], badge: 'Sınırlı', blurb: 'Tavana uzanan muz yapraklarıyla tropik bir köşe.' },
  { id: 9, slug: 'boston-egrelti', name: 'Boston Eğreltisi', latin: 'Nephrolepis exaltata', price: 590, size: 'Orta', light: 'Orta dolaylı', water: 'Toprağı nemli tut', categories: ['evcil-dostu'], blurb: 'Banyonun nemini seven yumuşak, dolgun yapraklar.' },
  { id: 10, slug: 'kauçuk', name: 'Kauçuk', latin: 'Ficus elastica', price: 990, size: 'Orta', light: 'Parlak dolaylı', water: 'Haftada bir göz at', categories: ['kolay', 'buyuk'], blurb: 'Koyu bordo, kalın yapraklı dayanıklı bir klasik.' },
  { id: 11, slug: 'orkide-beyaz', name: 'Beyaz Orkide', latin: 'Phalaenopsis', price: 840, size: 'Küçük', light: 'Parlak dolaylı', water: 'Haftada bir buz küpü', categories: ['hediye', 'evcil-dostu'], badge: 'Hediye', blurb: 'Haftalarca açık kalan zarif çiçekler.' },
  { id: 12, slug: 'peperomia-karpuz', name: 'Karpuz Peperomia', latin: 'Peperomia argyreia', price: 420, size: 'Küçük', light: 'Orta dolaylı', water: 'Haftada bir', categories: ['evcil-dostu', 'kolay', 'hediye'], blurb: 'Karpuz kabuğu desenli minik, sevimli yapraklar.' },
].map((p) => ({ ...p, image: img(p.slug), gallery: [img(p.slug), img(`${p.slug}-2`), img(`${p.slug}-3`)] }))

// Satış anahtarı. false: site gezilir, fiyatlar ve sepet gizlidir, "Gelince haber ver" görünür (components/Soon.jsx).
// Online satış açılınca, gerçek fiyatlar girildikten sonra true yapın: fiyatlar ve sepet geri gelir, Google'a da fiyat gönderilir.
export const SALES_OPEN = false

// Bursa içi aynı gün teslimat: hafta içi bu saate kadar verilen siparişler aynı gün kapıda.
export const SAME_DAY_CUTOFF = '14.00'

// Saksı değişim paketi ("Büyüyünce büyütelim").
export const REPOT_PRICE = 100
export const repotFrom = [
  { id: 'orta-buyuk', name: 'Orta Saye saksısından Büyük’e', target: 'Büyük', note: 'Eski Orta saksınız boşalır' },
  { id: 'baska-orta', name: 'Başka bir saksıdan Orta Saye saksısına', target: 'Orta', note: 'Bitkiniz Saye saksısıyla tanışır' },
  { id: 'baska-buyuk', name: 'Başka bir saksıdan Büyük Saye saksısına', target: 'Büyük', note: 'Bitkiniz Saye saksısıyla tanışır' },
]
export const repotContents = [
  'Bir boy büyük, kendi kendini sulayan Saye saksısı',
  'Taze, havalandırılmış bitki toprağı',
  'Pomza taşı: en alta drenaj, en üste örtü için',
  '12 ay etkili, yavaş salınımlı bitki besini',
  'Adım adım saksı değiştirme kartı',
]
