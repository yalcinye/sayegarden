import { stones, stonePrice } from './products.js'

// Şans Bambusu (/sans-bambusu): toprakta değil, cam vazoda suda yaşar. Cam vazo (tek çeşit) ve taş isteğe bağlıdır, ayrı ücretlidir; isteyen yalnızca bambuyu alır.
// Fiyatlar geçicidir (₺). Dal adedine göre gerçek fiyatı her satırın price alanına yazın.
// Anlamlar feng shui geleneğinden gelir, kaynaklar arasında küçük farklar vardır; kesin bir vaat gibi yazmayın.
// 4 dal satılmaz: Çincede dört sayısı "ölüm" sözcüğüne benzer okunur ve uğursuz sayılır.
const PRICE = 100
export const BAMBOO = {
  name: 'Şans Bambusu', latin: 'Dracaena sanderiana', to: '/sans-bambusu', height: '80–100 cm',
  keys: 'şans bambusu bambu lucky bamboo dracaena sanderiana suda yaşayan bitki vazo cam feng shui uğur hediye',
}

// Geçici fotoğraf (Unsplash, serbest kullanım; üç dallı). Kendi fotoğrafınız gelince yalnızca bu adres değişir.
export const bambooPhoto = (w = 900, h = Math.round(w * 1.25)) => `https://images.unsplash.com/photo-1643754547206-97f97802b916?w=${w}&h=${h}&fit=crop&auto=format&q=80`

export const stalks = [
  { n: 1, price: PRICE, word: 'Sadelik', text: 'Tek dal, sade ve anlamlı bir hayatı anlatır. Az eşyalı, sakin köşelere yakışır.', gift: 'Kendinize küçük bir hediye' },
  { n: 2, price: PRICE, word: 'Aşk', text: 'Yan yana iki dal, sevgiyi ve uyumu anlatır. Çiftlere en çok yakışan sayıdır.', gift: 'Sevgiliye, nişan ve yıl dönümü' },
  { n: 3, price: PRICE, word: 'Mutluluk', text: 'Üç dalın her biri bir dilektir: mutluluk, bolluk ve uzun ömür.', gift: 'Yeni ev ve aile büyükleri' },
  { n: 5, price: PRICE, word: 'Denge', text: 'Beş dal, beş elementi temsil eder: ağaç, ateş, toprak, metal ve su. Hayatın dengesini anlatır.', gift: 'Yeni bir döneme başlayanlar' },
  { n: 6, price: PRICE, word: 'Bereket', text: 'Çincede altı, akıcılık anlamına gelen sözcüğe benzer okunur. Şansın ve bereketin kolayca akması dileğidir.', gift: 'Yeni iş ve dükkân açılışı' },
  { n: 7, price: PRICE, word: 'Sağlık', text: 'Yedi dal, sağlık ve iyilik dileğidir.', gift: 'Geçmiş olsun ziyareti' },
  { n: 8, price: PRICE, word: 'Bolluk', text: 'Sekiz, Çin kültüründe en sevilen sayıdır. Büyümeyi, bolluğu ve başarıyı anlatır.', gift: 'İş yeri, ofis ve terfi' },
  { n: 9, price: PRICE, word: 'Büyük şans', text: 'Dokuz, tek haneli sayıların en büyüğüdür. Bol şans ve uzun süren mutluluk dileğidir.', gift: 'Doğum günü ve mezuniyet' },
  { n: 21, price: PRICE, word: 'Hepsi bir arada', text: 'Yirmi bir dal en güçlü dilek sayılır: sevgi, sağlık, bolluk ve mutluluk aynı vazoda.', gift: 'Unutulmaz, gösterişli bir hediye' },
]
export const stalkOf = (n) => stalks.find((s) => s.n === Number(n))
// 3B görünüm ve "Odanızda görün" için ürün karşılığı (dal adedi başına tek nesne)
const products = new Map()
export const bambooProduct = (n) => {
  if (!products.has(n)) products.set(n, { id: `bambu-${n}`, slug: `bambu-${n}`, name: BAMBOO.name, latin: BAMBOO.latin, size: 'Orta', price: stalkOf(n).price, categories: [], bamboo: n })
  return products.get(n)
}

// İsteğe bağlı cam vazo (fiyat geçicidir) ve dibindeki taş. Hiçbiri önceden seçili gelmez.
export const VASE_PRICE = 100
// Hazır set: cam vazo ve taş birlikte alınınca toplamdan düşen tutar (₺, geçici). Nasıl seçilirse seçilsin kendiliğinden uygulanır.
export const SET_OFF = 30
export const isSet = (vase, stone) => Boolean(vase && vaseStone(stone))
export const bambooPrice = (n, vase, stone) => stalkOf(n).price + (vase ? VASE_PRICE : 0) + (vaseStone(stone)?.price || 0) - (isSet(vase, stone) ? SET_OFF : 0)
export const bambooUrl = ({ n, vase, stone }) => `${BAMBOO.to}?adet=${n}&vazo=${vase ? 1 : 0}${stone ? `&tas=${stone}` : ''}`
// "yalnızca bambu" · "cam vazo" · "cam vazo, beyaz taş"
export const bambooExtras = (vase, stone) => [vase && 'cam vazo', vaseStone(stone)?.name.toLocaleLowerCase('tr-TR')].filter(Boolean).join(', ') || 'yalnızca bambu'
export const vaseStones = [
  { id: 'beyaz', name: 'Beyaz taş', note: 'Ferah ve aydınlık', price: stonePrice('dolomit-beyaz'), hex: stones.find((s) => s.id === 'dolomit-beyaz').hex },
  { id: 'antrasit', name: 'Antrasit taş', note: 'Koyu ve modern', price: stonePrice('dolomit-antrasit'), hex: stones.find((s) => s.id === 'dolomit-antrasit').hex },
]
export const vaseStone = (id) => vaseStones.find((s) => s.id === id)

export const bambooCare = [
  { icon: 'drop', title: 'Haftada bir su', text: 'Suyu haftada bir yenileyin. Kökler her zaman suyun altında kalsın.' },
  { icon: 'leaf', title: 'Temiz su', text: 'Yağmur suyu, damıtılmış ya da arıtılmış su en iyisidir. Klor, kireç ve florür yaprak uçlarını kurutabilir; suyu bekletmek yalnızca kloru azaltır.' },
  { icon: 'sun', title: 'Dolaylı ışık', text: 'Aydınlık ama güneş almayan bir köşe seçin. Doğrudan güneş yaprakları yakar, suyu yosunlandırır.' },
  { icon: 'thermo', title: 'Ilık oda', text: '18–27 °C arası idealdir. Kalorifer üstünden, klima önünden ve soğuk cereyandan uzak tutun.' },
]

export const bambooFaqs = [
  { q: 'Vazosuz alabilir miyim?', a: 'Evet. Yalnızca bambuyu seçip kendi vazonuzda kullanabilirsiniz. Dallar 80–100 cm olduğu için devrilmeyecek, ağır tabanlı ve yüksek bir cam vazo seçin; dibine taş koymak dalları dik tutar. İsterseniz vazoyu ve taşı da bizden ekleyebilirsiniz.' },
  { q: 'Gerçekten bambu mu?', a: 'Adı bambu olsa da aslında bir dracaena türüdür (Dracaena sanderiana). Dalları bambuya benzediği için bu adla anılır. Suda yaşayabilmesi de onu özel kılar.' },
  { q: 'Neden 4 dal seçeneği yok?', a: 'Çincede dört sayısı, “ölüm” sözcüğüne çok benzer okunur ve uğursuz sayılır. Bu yüzden şans bambusu geleneğinde dört dal hediye edilmez.' },
  { q: 'Su ne kadar olmalı?', a: 'Köklerin tamamını ve taşların birkaç santim üstünü örtecek kadar yeter. Vazoyu ağzına kadar doldurmayın.' },
  { q: 'Bir dal sarardı, ne yapmalıyım?', a: 'Sararan dal yeniden yeşermez. Suyu bozmaması için onu vazodan çıkarın, taşları ve vazoyu yıkayıp suyu yenileyin. Takılırsanız [WhatsApp’tan fotoğraf gönderin](wa).' },
  { q: 'Su yeşillendi, neden?', a: 'Cam vazoya çok ışık geldiğinde yosun oluşur; bitkiniz için acil bir durum değildir. Vazoyu ve taşları yıkayın, suyu yenileyin, vazoyu güneşten biraz uzaklaştırın.' },
  { q: 'Besin vermeli miyim?', a: 'İlk aylarda gerekmez. Sonrasında çok seyreltilmiş sıvı besinden az miktarda vermek yeter; fazlası suda yaşayan kökleri yakar. Yapraklar sararırsa besini kesin.' },
  { q: 'Boyu hep aynı mı?', a: 'Dallarımız 80–100 cm arasındadır. Canlı bir bitki olduğu için her dalın boyu ve yaprakları biraz farklıdır.' },
]
