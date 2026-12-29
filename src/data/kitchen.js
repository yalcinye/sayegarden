// Mutfak Bahçesi (/mutfak-bahcesi): kendi kendini sulayan 2'li, 3'lü ve 4'lü saksı seti; her saksının bitkisini müşteri seçer.
// Fiyatlar geçicidir (₺). Malzeme ve ölçüler üretimle kesinleşince buraya ve sayfaya yazılacak.
const PRICE = 100
export const KITCHEN = {
  name: 'Mutfak Bahçesi', to: '/mutfak-bahcesi',
  keys: 'mutfak bahçesi mutfak balkon tezgah masa set saksı seti ot baharat biberiye kekik lavanta biber çeri domates çilek nane fesleğen top fesleğen yeşil fesleğen reyhan sebze meyve aromatik',
}
export const kitchenSizes = [
  { n: 2, name: '2’li', price: PRICE, note: 'Dar tezgâha' },
  { n: 3, name: '3’lü', price: PRICE, note: 'Masa ve tezgâha' },
  { n: 4, name: '4’lü', price: PRICE, note: 'Balkona, büyük masaya' },
]
export const kitchenSize = (n) => kitchenSizes.find((s) => s.n === Number(n))
export const kitchenPrice = (plants) => kitchenSize(plants.length)?.price ?? 0

// water: 'az' (kuru toprak sever) ya da 'cok' (düzenli su ister)
export const kitchenPlants = [
  { id: 'biberiye', name: 'Biberiye', water: 'az', sun: 'Günde en az 6 saat güneş', use: 'Fırın patates, et ve ekmek', tip: 'Uçlarından keserek toplayın, kestikçe sıklaşır.' },
  { id: 'kekik', name: 'Kekik', water: 'az', sun: 'Günde en az 6 saat güneş', use: 'Izgara, salata ve zeytinyağı', tip: 'Küçük yapraklı, yayvan büyür. Sık sık kesin.' },
  { id: 'lavanta', name: 'Lavanta', water: 'az', sun: 'Günde en az 6 saat güneş', use: 'Kokusu ve mor çiçekleri için', tip: 'Güneşi en çok arayanlardan. En rahat ettiği yer balkondur.' },
  { id: 'biber', name: 'Biber', water: 'cok', sun: 'Günde 6–8 saat güneş', use: 'Minik, renkli biberler', tip: 'Sıcağı sever, bodur kalır. Çiçek açınca dalını hafifçe sallamak meyve tutmasına yardım eder.' },
  { id: 'domates', name: 'Çeri domates', water: 'cok', sun: 'Günde 6–8 saat güneş', use: 'Küçük, kiraz boyu domatesler', tip: 'Saksıda yetişen çeşit. Çiçek açınca dalını hafifçe sallayın.' },
  { id: 'cilek', name: 'Çilek', water: 'cok', sun: 'Günde en az 6 saat güneş', use: 'Dalından koparmalık', tip: 'Kuruyan yaprakları alın, meyveler saksının kenarından sarksın.' },
  { id: 'nane', name: 'Nane', water: 'cok', sun: 'Güneş ya da yarı gölge', use: 'Çay, cacık ve limonata', tip: 'Hızlı yayılır, sık sık kesin. Güneşi az olan mutfağa en uygunu.' },
  { id: 'top-feslegen', name: 'Top fesleğen', water: 'cok', sun: 'Günde en az 6 saat güneş', use: 'Minik yapraklı, mis kokulu', tip: 'Kendiliğinden yuvarlak büyür. Soğuğa dayanmaz.' },
  { id: 'yesil-feslegen', name: 'Yeşil fesleğen', water: 'cok', sun: 'Günde en az 6 saat güneş', use: 'Domates, makarna ve pesto', tip: 'Çiçek tomurcuklarını koparın, yaprak vermeye devam eder.' },
  { id: 'reyhan', name: 'Reyhan', water: 'cok', sun: 'Günde en az 6 saat güneş', use: 'Salata, şerbet ve kebap yanı', tip: 'Mor yapraklı fesleğen. Tomurcuklarını koparın, soğuktan koruyun.' },
]
export const kitchenPlant = (id) => kitchenPlants.find((p) => p.id === id)
// Reyhanın fotoğrafı gelince public/static/mutfak/reyhan.webp olarak eklenip buradan çıkarılacak; o zamana kadar çizimi görünür.
const noPhoto = ['reyhan']
export const kitchenPhoto = (id) => (noPhoto.includes(id) ? null : `/static/mutfak/${id}.webp`)
export const plantList = (plants) => plants.map((id) => kitchenPlant(id).name).join(', ')
export const kitchenUrl = (plants) => `${KITCHEN.to}?bitki=${plants.join(',')}`

// Hazır karışımlar: su istekleri aynı olan bitkiler. Set boyuna göre baştan tekrar eder.
export const kitchenMixes = [
  { id: 'akdeniz', name: 'Akdeniz', note: 'Az su ister', plants: ['biberiye', 'kekik', 'lavanta'] },
  { id: 'yaz', name: 'Yaz sofrası', note: 'Bol su ister', plants: ['domates', 'biber', 'cilek'] },
  { id: 'koku', name: 'Kokulu yapraklar', note: 'Bol su ister', plants: ['yesil-feslegen', 'nane', 'reyhan', 'top-feslegen'] },
]
export const fillSet = (plants, n) => Array.from({ length: n }, (_, i) => plants[i % plants.length])
// 'az' | 'cok' | 'karma'
export const waterOf = (plants) => { const w = new Set(plants.map((id) => kitchenPlant(id).water)); return w.size > 1 ? 'karma' : [...w][0] }
export const waterText = {
  az: ['Su istekleri uyumlu', 'Kuru toprağı severler. Hazne boşalınca toprak kuruyana kadar bekleyin, sonra doldurun.'],
  cok: ['Su istekleri uyumlu', 'Düzenli su isterler. Yazın hazneyi sık kontrol edin, boşalınca doldurun.'],
  karma: ['Su istekleri farklı', 'Bu sette hem kuru toprak sevenler hem suyu sevenler var. Birlikte seçebilirsiniz; en kolay bakım için benzer olanları bir araya getirin.'],
}

export const kitchenPlaces = [
  { id: 'mutfak', name: 'Mutfak', text: 'Tezgâhın pencere önündeki, güneş alan yerine koyun. Ocağın ve fırının sıcağından uzak tutun.' },
  { id: 'kapali', name: 'Kapalı balkon', text: 'Güneşi bol alan cam kenarı bitkilerin hepsi için çok uygundur. Yazın öğle sıcağında camı aralayın.' },
  { id: 'acik', name: 'Açık balkon', text: 'En bol güneş burada. Yağmurda hazne taşabilir, seti saçak altına alın. Don beklenen gecelerde içeri taşıyın.' },
]

export const kitchenFaqs = [
  { q: 'Her saksıya farklı bitki seçebilir miyim?', a: 'Evet. Her saksının bitkisini tek tek seçersiniz, isterseniz aynı bitkiden birkaç tane de koyabilirsiniz. Biberiye, kekik ve lavanta kuru toprağı; ötekiler suyu sever. Benzer olanları bir araya getirirseniz bakımı kolaylaşır.' },
  { q: 'Mutfakta güneş az, yine de olur mu?', a: 'Nane yarı gölgeye de uyar, ötekiler bol güneş ister. Güneş almayan bir tezgâhta zayıf ve seyrek büyürler; biber, domates ve çilek meyve vermeyebilir. Mutfağınız loşsa seti balkona ya da güneşli bir pencere önüne koyun.' },
  { q: 'Su haznesi nasıl çalışır?', a: 'Hazneyi siz doldurursunuz, fitil suyu toprağa taşır. Öteki saksılarımızla aynı mantıktır; [nasıl çalıştığını blogda anlattık](/blog/kendi-kendini-sulayan-saksi-nasil-calisir).' },
  { q: 'Kışın balkonda kalabilir mi?', a: 'Don beklenen gecelerde içeri alın. Biber, domates, fesleğen ve reyhan soğuğa dayanmaz; haznede donan su da saksıya zarar verebilir.' },
  { q: 'Bütün bitkiler her mevsim olur mu?', a: 'Biber, domates, fesleğen ve reyhan sıcak mevsim bitkileridir; en iyi ilkbahar sonundan yaz sonuna kadar büyürler. Ömürleri çoğunlukla bir mevsimdir; mevsimi bitince o saksıya yeni bir bitki dikebilirsiniz.' },
  { q: 'Ölçüleri ne kadar?', a: 'Set şu an hazırlık aşamasında. Kesin ölçülerini ve malzemesini satışa çıkarken bu sayfaya yazacağız. Haber almak isterseniz [WhatsApp’tan yazın](wa).' },
]
