// Mutfak Bahçesi (/mutfak-bahcesi): kendi kendini sulayan 2'li, 3'lü ve 4'lü saksı seti; her saksının bitkisini müşteri seçer.
// Fiyatlar geçicidir (₺). Malzeme ve ölçüler üretimle kesinleşince buraya ve sayfaya yazılacak.
const PRICE = 100
export const KITCHEN = {
  name: 'Mutfak Bahçesi', to: '/mutfak-bahcesi',
  keys: 'mutfak bahçesi mutfak balkon tezgah masa set saksı seti ot baharat biberiye kekik lavanta biber çeri domates çilek nane fesleğen top fesleğen yeşil fesleğen reyhan sebze meyve aromatik',
}
export const kitchenSizes = [
  { n: 2, name: '2’li', price: PRICE },
  { n: 3, name: '3’lü', price: PRICE },
  { n: 4, name: '4’lü', price: PRICE },
]
export const kitchenSize = (n) => kitchenSizes.find((s) => s.n === Number(n))
export const kitchenPrice = (plants) => kitchenSize(plants.length)?.price ?? 0

// water: 'az' (kuru toprak sever) ya da 'cok' (düzenli su ister)
export const kitchenPlants = [
  { id: 'biberiye', name: 'Biberiye', slogan: 'Kestikçe çoğalır', say: 'Et pişerken bir dal kesin, taze taze tavaya atın.', water: 'az', sun: 'Günde en az 6 saat güneş', tip: 'Uçlarından keserek toplayın, kestikçe sıklaşır.' },
  { id: 'kekik', name: 'Kekik', slogan: 'Izgaranın en yakın dostu', say: 'Köfteye, salataya, zeytinyağına; birkaç dal yeter.', water: 'az', sun: 'Günde en az 6 saat güneş', tip: 'Küçük yapraklı, yayvan büyür. Sık sık kesin.' },
  { id: 'lavanta', name: 'Lavanta', slogan: 'Dokunun, mutfak koksun', say: 'Dalına elinizi sürün, kokusu parmaklarınızda kalsın.', water: 'az', sun: 'Günde en az 6 saat güneş', tip: 'Güneşi en çok arayanlardan. En rahat ettiği yer balkondur.' },
  { id: 'biber', name: 'Biber', slogan: 'Tezgâhın en renklisi', say: 'Minik biberler dalında yavaş yavaş renk değiştirir.', water: 'cok', sun: 'Günde 6–8 saat güneş', tip: 'Sıcağı sever, bodur kalır. Çiçek açınca dalını hafifçe sallamak meyve tutmasına yardım eder.' },
  { id: 'domates', name: 'Çeri domates', slogan: 'Dalından salataya', say: 'Kızaranı koparın, yıkayın, tabağa ekleyin.', water: 'cok', sun: 'Günde 6–8 saat güneş', tip: 'Saksıda yetişen çeşit. Çiçek açınca dalını hafifçe sallayın.' },
  { id: 'cilek', name: 'Çilek', slogan: 'İlk kızaran sizin olsun', say: 'Kahvaltı sofrasına dalından taze çilek.', water: 'cok', sun: 'Günde en az 6 saat güneş', tip: 'Kuruyan yaprakları alın, meyveler saksının kenarından sarksın.' },
  { id: 'nane', name: 'Nane', slogan: 'Kestikçe gürleşir', say: 'Çaya iki yaprak, cacığa bir tutam; hep elinizin altında.', water: 'cok', sun: 'Güneş ya da yarı gölge', tip: 'Hızlı yayılır, sık sık kesin. Güneşi az olan mutfağa en uygunu.' },
  { id: 'top-feslegen', name: 'Top fesleğen', slogan: 'Minik yaprak, büyük koku', say: 'Salatanın üstüne birkaç yaprak serpin, doğramanıza gerek yok.', water: 'cok', sun: 'Günde en az 6 saat güneş', tip: 'Kendiliğinden yuvarlak büyür. Soğuğa dayanmaz.' },
  { id: 'yesil-feslegen', name: 'Yeşil fesleğen', slogan: 'Makarnanın son dokunuşu', say: 'Ocaktan alınca birkaç yaprak koparın, üstüne ekleyin.', water: 'cok', sun: 'Günde en az 6 saat güneş', tip: 'Çiçek tomurcuklarını koparın, yaprak vermeye devam eder.' },
  { id: 'reyhan', name: 'Reyhan', slogan: 'Yazın mor şerbeti', say: 'Kebabın yanına taze taze, şerbetine bol bol.', water: 'cok', sun: 'Günde en az 6 saat güneş', tip: 'Mor yapraklı fesleğen. Tomurcuklarını koparın, soğuktan koruyun.' },
]
export const kitchenPlant = (id) => kitchenPlants.find((p) => p.id === id)
// Reyhanın görseli geçici: yeşil fesleğen fotoğrafı mora boyandı. Gerçek fotoğrafı gelince reyhan/ust-reyhan/gur-reyhan.webp yeni adlarla değiştirilip bu listeden çıkarılacak.
export const samplePhoto = ['reyhan']
export const kitchenPhoto = (id) => `/static/mutfak/${id}.webp`
// Yakın çekim (seçim daireleri)
export const potPhoto = (id) => `/static/mutfak/ust-${id}.webp`
// Setteki saksıların içinde görünen, arka planı saydam kare (KitchenSet)
export const bushPhoto = (id) => `/static/mutfak/gur-${id}.webp`
export const plantList = (plants) => plants.map((id) => kitchenPlant(id).name).join(', ')
export const kitchenUrl = (plants) => `${KITCHEN.to}?bitki=${plants.join(',')}`

// Hazır karışımlar: su istekleri aynı olan bitkiler. Set boyuna göre baştan tekrar eder.
export const kitchenMixes = [
  { id: 'akdeniz', name: 'Akdeniz', note: 'Az su ister', plants: ['biberiye', 'kekik', 'lavanta'] },
  { id: 'yaz', name: 'Yaz sofrası', note: 'Bol su ister', plants: ['domates', 'biber', 'cilek'] },
  { id: 'koku', name: 'Kokulu yapraklar', note: 'Bol su ister', plants: ['yesil-feslegen', 'nane', 'top-feslegen', 'reyhan'] },
]
export const fillSet = (plants, n) => Array.from({ length: n }, (_, i) => plants[i % plants.length])
// 'az' | 'cok' | 'karma'
export const waterOf = (plants) => { const w = new Set(plants.map((id) => kitchenPlant(id).water)); return w.size > 1 ? 'karma' : [...w][0] }
// Setteki bitkilerle yapılabilecekler: need'deki her gruptan en az biri sette olmalı. Çok bitkili fikirler önce gelir.
// Lavanta ve biber için yemek fikri yok: çeşitlerinin yemeklik olduğu kesinleşmeden yazılmaz.
const basil = ['yesil-feslegen', 'top-feslegen']
const ideas = [
  { name: 'Bruschetta', how: 'Kızarmış ekmeğe doğranmış domates, fesleğen ve zeytinyağı.', need: [['domates'], basil] },
  { name: 'Fırında tavuk ve patates', how: 'Tepsiye birkaç dal biberiye, üstüne taze kekik.', need: [['biberiye'], ['kekik']] },
  { name: 'Çilekli naneli limonata', how: 'Limon suyu, ezilmiş çilek, birkaç yaprak nane ve buz.', need: [['cilek'], ['nane']] },
  { name: 'Çoban salata', how: 'Çeri domatesleri ikiye bölün, üstüne taze nane kıyın.', need: [['domates'], ['nane']] },
  { name: 'Biberiyeli et', how: 'Et mühürlenirken tavaya bir dal biberiye ve tereyağı.', need: [['biberiye']] },
  { name: 'Fesleğenli makarna', how: 'Yaprakları en son, ocaktan alınca ekleyin.', need: [['yesil-feslegen']] },
  { name: 'Reyhan şerbeti', how: 'Sıcak suda demleyin, limon ve şekerle soğutun.', need: [['reyhan']] },
  { name: 'Naneli cacık', how: 'Yoğurt, salatalık ve ince kıyılmış taze nane.', need: [['nane']] },
  { name: 'Kekikli köfte', how: 'Harcına taze kekik yapraklarını sıyırıp katın.', need: [['kekik']] },
  { name: 'Peynirli domates tabağı', how: 'Dilim domates, beyaz peynir, üstüne minik fesleğen yaprakları.', need: [['top-feslegen']] },
  { name: 'Çilekli kahvaltı kâsesi', how: 'Yoğurt, yulaf ve dalından taze çilek.', need: [['cilek']] },
  { name: 'Zeytinyağlı domates', how: 'İkiye bölün, zeytinyağı ve bir tutam tuz yeter.', need: [['domates']] },
]
export const kitchenIdeas = (plants) => ideas.map((d) => ({ ...d, uses: d.need.map((g) => g.find((id) => plants.includes(id))) })).filter((d) => d.uses.every(Boolean)).slice(0, 4)

// "Mutfağım uygun mu?" (KitchenLight). Işık basamağı: 3 bol güneş, 2 yarım gün, 1 yarı gölge, 0 yetersiz.
// Kaynak: Penn State ve Iowa State Extension (otlar günde 6–8 saat güneş ister, güney en iyisi; nane ve kekik doğu/batı penceresine de uyar),
// NDSU Extension (domates ve biber en çok ışığı isteyenler). Pencereden uzaklaştıkça ışık hızla azalır.
const SUN = { guney: [3, 1, 0], dogu: [2, 1, 0], bati: [2, 1, 0], kuzey: [1, 0, 0] }
export const sunLevel = (side, far, blocked) => Math.max(0, SUN[side][far] - (blocked ? 1 : 0))
// Bitkinin [uygun olduğu, idare ettiği] en düşük basamak
const NEED = { nane: [2, 1], kekik: [2, 2], biber: [3, 3], domates: [3, 3], lavanta: [3, 3] }
export const sunFit = (id, level) => { const [good, ok] = NEED[id] ?? [3, 2]; return level >= good ? 'iyi' : level >= ok ? 'olur' : 'yok' }
// Önerilen set: hepsi o ışığa uyan ve su isteği aynı olan bitkiler
export const sunSet = (level, n) => fillSet(['nane', 'yesil-feslegen', 'top-feslegen', 'cilek'].filter((id) => sunFit(id, level) !== 'yok'), n)

export const kitchenFaqs = [
  { q: 'Seti nereye koymalıyım?', a: 'Bol güneş alan her yere: mutfağa, masaya ya da balkona. Ocağın ve fırının sıcağından uzak tutun. Açık balkonda yağmur suyu hazneyi taşırabilir, saçak altı daha uygundur.' },
  { q: 'Her saksıya farklı bitki seçebilir miyim?', a: 'Evet. Her saksının bitkisini tek tek seçersiniz, isterseniz aynı bitkiden birkaç tane de koyabilirsiniz. Biberiye, kekik ve lavanta kuru toprağı; ötekiler suyu sever. Benzer olanları bir araya getirirseniz bakımı kolaylaşır.' },
  { q: 'Mutfakta güneş az, yine de olur mu?', a: 'Nane yarı gölgeye de uyar, ötekiler bol güneş ister. Güneş almayan bir tezgâhta zayıf ve seyrek büyürler; biber, domates ve çilek meyve vermeyebilir. Mutfağınız loşsa seti balkona ya da güneşli bir pencere önüne koyun.' },
  { q: 'Su haznesi nasıl çalışır?', a: 'Hazneyi siz doldurursunuz, fitil suyu toprağa taşır. Öteki saksılarımızla aynı mantıktır; [nasıl çalıştığını blogda anlattık](/blog/kendi-kendini-sulayan-saksi-nasil-calisir).' },
  { q: 'Kışın balkonda kalabilir mi?', a: 'Don beklenen gecelerde içeri alın. Biber, domates, fesleğen ve reyhan soğuğa dayanmaz; haznede donan su da saksıya zarar verebilir.' },
  { q: 'Bütün bitkiler her mevsim olur mu?', a: 'Biber, domates, fesleğen ve reyhan sıcak mevsim bitkileridir; en iyi ilkbahar sonundan yaz sonuna kadar büyürler. Ömürleri çoğunlukla bir mevsimdir; mevsimi bitince o saksıya yeni bir bitki dikebilirsiniz.' },
  { q: 'Ölçüleri ne kadar?', a: 'Set şu an hazırlık aşamasında. Kesin ölçülerini ve malzemesini satışa çıkarken bu sayfaya yazacağız. Haber almak isterseniz [WhatsApp’tan yazın](wa).' },
]
