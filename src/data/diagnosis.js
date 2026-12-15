// Bitki Doktoru'nun bilgi tabanı: belirti + toprağın nemi -> olası nedenler (ilki en olası olan).
// Kaynaklar: Penn State, Maryland, Illinois, Iowa State, Minnesota ve SDSU Extension bitki sorunları rehberleri; RHS.
// Böcek ilacı önermeyin: bitki koruma ürünlerinin internetten tanıtımı yasaktır.

export const SYMPTOMS = [
  ['sari', 'Yapraklar sararıyor', 'Yeşil solup sarıya dönüyor'],
  ['uc', 'Yaprak uçları kahverengi', 'Uçlar ya da kenarlar kuru, gevrek'],
  ['sarkik', 'Yapraklar sarkıyor', 'Bitki yorgun ve pörsük duruyor'],
  ['leke', 'Yapraklarda leke var', 'Kahverengi, koyu ya da soluk lekeler'],
  ['dokuluyor', 'Yaprak döküyor', 'Yapraklar kendiliğinden düşüyor'],
  ['ciliz', 'Uzayıp seyrekleşti', 'Saplar ince, yaprak araları açık'],
  ['bocek', 'Böcek ya da ağ gördüm', 'İnce ağ, yapışkanlık, küçük sinekler'],
  ['buyumuyor', 'Hiç büyümüyor', 'Aylardır yeni yaprak vermedi'],
]
export const SOILS = [
  ['kuru', 'Kuru', 'Parmağım temiz çıktı, toprak dağılıyor.'],
  ['nemli', 'Hafif nemli', 'Serin ve biraz yapışkan.'],
  ['islak', 'Islak', 'Parmağım çamurlandı ya da haznede çok su var.'],
]

export const CAUSES = {
  fazlasu: {
    title: 'Fazla su almış',
    why: 'Toprak uzun süre ıslak kalınca kökler hava alamaz ve suyu çekemez. Bu yüzden bitki ıslak toprakta bile susuz gibi görünür.',
    steps: ['Haznede kalan suyu boşaltın ve toprak kuruyana kadar yeniden doldurmayın.', 'Bitkiyi aydınlık ama öğle güneşi almayan bir yere koyun; toprak daha çabuk kurur.', 'Tamamen sararan ya da yumuşayan yaprakları temiz bir makasla kesin.', 'Toprak kötü kokuyorsa ya da gövde dipten yumuşadıysa köklere bakın: sağlıklı kök diri, çürüyen kök koyu ve yumuşaktır. Bize fotoğrafını gönderin.'],
    time: 'Kökler sağlamsa birkaç hafta içinde toparlanır. Sararan yaprak yeniden yeşermez; yeni yapraklara bakın.',
  },
  susuzluk: {
    title: 'Susuz kalmış',
    why: 'Hazne boşalmış ve toprak tamamen kurumuş. Bitki su kaybetmemek için yapraklarını indirir, sonra kurutur.',
    steps: ['Hazneyi oda sıcaklığındaki suyla doldurun.', 'Toprak çok kuruduysa üstten de bir kez, yavaş yavaş sulayın: kupkuru toprak fitilden suyu zor çeker.', 'Bitkiyi birkaç saat doğrudan güneşten uzak tutun.', 'Bir daha unutmamak için bakım rehberindeki “Takvimime ekle” düğmesini kullanın.'],
    time: 'Sarkan yapraklar çoğu zaman bir gün içinde doğrulur. Kuruyan kısımlar düzelmez, makasla alabilirsiniz.',
  },
  azisik: {
    title: 'Işığı az geliyor',
    why: 'Az ışıkta bitki pencereye doğru uzanır; sapları incelir, yeni yaprakları küçülür ve suyu yavaş kullanır.',
    steps: ['Bitkiyi pencereye bir iki metre yaklaştırın; öğle güneşi doğrudan vurmasın.', 'Yapraklarının tozunu nemli bezle alın, ışığı daha iyi tutar.', 'Dengeli büyümesi için saksıyı ayda bir çeyrek tur çevirin.', 'Uzayan dalları budamak için ilkbaharı bekleyin.'],
    time: 'Uzamış saplar kısalmaz ama bir iki ay içinde gelen yeni yapraklar daha sık ve güçlü olur.',
  },
  cokgunes: {
    title: 'Güneş yanığı',
    why: 'Camın arkasındaki sert öğle güneşi yaprakta soluk, sonra kahverengileşen kuru lekeler bırakır. Loş bir yerden birden güneşe alınan bitkilerde sık görülür.',
    steps: ['Bitkiyi pencereden bir iki adım geri çekin ya da araya tül perde koyun.', 'Güneşe alıştıracaksanız bunu bir iki haftaya yayın.', 'Çok zarar gören yaprakları kesin, hafif lekeli olanlar kalabilir.'],
    time: 'Lekeler kaybolmaz ama büyümez de. Yeni yapraklar temiz çıkıyorsa sorun çözülmüştür.',
  },
  kuruhava: {
    title: 'Hava çok kuru',
    why: 'Kalorifer ve klima havayı kurutur. Su yaprağın ucuna yetişemeden buharlaşır ve uçlar kurur.',
    steps: ['Bitkiyi petekten, klimadan ve sıcak hava üfleyen yerlerden uzaklaştırın.', 'Diğer bitkilerle yan yana koyun ya da yanına su dolu bir çakıl tepsisi yerleştirin.', 'Kuru uçları, yeşil kısma girmeden yaprağın biçimine uygun kesin.'],
    time: 'Kuruyan uç yeşermez. Yeni yaprakların ucu yeşil kalıyorsa yeri doğrudur.',
  },
  su: {
    title: 'Suyu kireçli ya da besini fazla',
    why: 'Kireç, florür ve fazla besin toprakta birikir, yaprak uçlarını yakar. Toprağın üstünde beyaz bir kabuk görebilirsiniz.',
    steps: ['Filtrelenmiş su ya da yağmur suyu kullanın.', 'Besin veriyorsanız bir sonraki dozu atlayın.', 'Toprağın üstündeki beyaz kabuğu ince bir tabaka hâlinde alıp taze toprakla değiştirin.'],
    time: 'Birkaç hafta içinde yeni uçların sağlıklı kaldığını görürsünüz.',
  },
  degisim: {
    title: 'Yeni yerine alışıyor',
    why: 'Yolculuk, taşınma ve ışık değişikliği bitkiyi yorar. İlk haftalarda birkaç yaprak dökmesi olağandır.',
    steps: ['Bitkiye uygun ışığı alan bir yer seçin ve yerini bir daha değiştirmeyin.', 'Fazladan su ve besin vermeyin.', 'İki üç hafta bekleyin, yalnızca dökülen yaprakları toplayın.'],
    time: 'Çoğu bitki iki ila dört haftada alışır. Dökülme artarak sürüyorsa bize yazın.',
  },
  soguk: {
    title: 'Üşümüş ya da cereyanda kalmış',
    why: 'Salon bitkileri tropik kökenlidir. Soğuk cam kenarı, açık pencere ve kapı önü yaprakların kararmasına ve dökülmesine yol açabilir.',
    steps: ['Bitkiyi pencere, kapı ve klima cereyanından uzaklaştırın.', 'Gece de 15 °C’nin altına düşmeyen bir yerde tutun.', 'Toprağı ıslak tutmayın; soğukta ıslak kalan kök çürür.'],
    time: 'Kararan yaprak düzelmez. Sıcak ve sabit bir yerde yeni yapraklar sağlıklı gelir.',
  },
  bocek: {
    title: 'Yaprak zararlısı olabilir',
    why: 'İnce ağ kırmızı örümceği, yapışkan yapraklar ve pamuk gibi topaklar kabuklu ya da unlu biti düşündürür. Toprakta uçuşan küçük sinekler ise toprağın uzun süre ıslak kaldığını gösterir.',
    steps: ['Bitkiyi diğer bitkilerden ayırın.', 'Yaprakların iki yüzünü ılık suyla yıkayın, gövdeyi nemli bezle silin.', 'Küçük sinekler varsa hazneyi doldurmadan önce toprağın kurumasını bekleyin.', 'Üç dört günde bir yaprak altlarına bakıp yıkamayı tekrarlayın. Yakından bir fotoğraf gönderin, ne olduğunu birlikte bulalım.'],
    time: 'Düzenli temizlikle birkaç haftada azalır. Yayılıyorsa beklemeyin, bize yazın.',
  },
  dogal: {
    title: 'Doğal yaprak yenilenmesi',
    why: 'Yalnızca en alttaki bir iki yaşlı yaprak sararıyorsa bitki gücünü yeni yapraklara veriyordur.',
    steps: ['Tamamen sararan yaprağı dipten kesin.', 'Yeni yapraklar sağlıklıysa bakımınıza aynen devam edin.'],
    time: 'Aynı anda çok sayıda yaprak sararıyorsa neden büyük ihtimalle başkadır.',
  },
  dinlenme: {
    title: 'Kış dinlenmesinde',
    why: 'Günler kısalınca salon bitkilerinin çoğu büyümeyi yavaşlatır ya da durdurur. Yaprakları diriyse sağlıklıdır.',
    steps: ['Besin vermeyin, hazneyi ancak toprak kuruyunca doldurun.', 'Pencereye biraz yaklaştırın, yapraklarının tozunu alın.', 'Mart ayını bekleyin.'],
    time: 'İlkbaharda günler uzayınca yeni sürgünler başlar.',
  },
  kokdar: {
    title: 'Kökleri saksıya sığmıyor',
    why: 'Kökler saksıyı doldurduysa toprak çabuk kurur, bitki büyüyecek yer bulamaz.',
    steps: ['İç saksının tabanına ve hazneye bakın; kökler taşıyorsa zamanı gelmiştir.', 'Mart–mayıs arasında bir boy büyük saksıya geçirin.'],
    time: 'Saksı değişiminden sonra birkaç haftada yeni büyüme görülür.',
    link: ['Saksı Değişim Paketi', '/saksi-degisimi'],
  },
}

const MAP = {
  sari: { kuru: ['susuzluk', 'dogal', 'kokdar'], nemli: ['fazlasu', 'azisik', 'dogal'], islak: ['fazlasu', 'azisik'] },
  uc: { kuru: ['susuzluk', 'kuruhava', 'su'], nemli: ['kuruhava', 'su'], islak: ['fazlasu', 'kuruhava', 'su'] },
  sarkik: { kuru: ['susuzluk', 'kokdar'], nemli: ['degisim', 'soguk', 'fazlasu'], islak: ['fazlasu', 'soguk'] },
  leke: { kuru: ['cokgunes', 'susuzluk', 'bocek'], nemli: ['cokgunes', 'soguk', 'bocek'], islak: ['fazlasu', 'cokgunes', 'bocek'] },
  dokuluyor: { kuru: ['susuzluk', 'degisim', 'soguk'], nemli: ['degisim', 'soguk', 'azisik'], islak: ['fazlasu', 'degisim', 'soguk'] },
  ciliz: { kuru: ['azisik', 'susuzluk'], nemli: ['azisik'], islak: ['azisik', 'fazlasu'] },
  bocek: { kuru: ['bocek', 'kuruhava'], nemli: ['bocek', 'kuruhava'], islak: ['bocek', 'fazlasu'] },
  buyumuyor: { kuru: ['susuzluk', 'kokdar', 'azisik'], nemli: ['azisik', 'kokdar'], islak: ['fazlasu', 'azisik'] },
}

export function diagnose(symptom, soil, date = new Date()) {
  const list = [...MAP[symptom][soil]]
  const m = date.getMonth()
  // Ekim–şubat arasında büyümenin durması çoğu zaman olağandır.
  if (symptom === 'buyumuyor' && (m >= 9 || m <= 1)) soil === 'nemli' ? list.unshift('dinlenme') : list.splice(1, 0, 'dinlenme')
  return list.slice(0, 3)
}

// Bitkinin kendi rehberinde bu belirtiye uyan notlar.
const WORDS = {
  sari: /sarar/i, uc: /uçlar|uçları|kenar/i, sarkik: /sark|düştü|yumuşak|devril|kıvrıl|kırış/i, leke: /leke|nokta/i,
  dokuluyor: /dök/i, ciliz: /uzay|seyrek|arası açıldı|çıplak|soluk/i, bocek: /ağ var|ince ağ|yapış/i, buyumuyor: /yeni dal|uzamıyor|açılmakta|çiçek açmıyor/i,
}
export const notesFor = (guide, symptom) => (guide ? [...guide.problems, ...guide.faq].filter(([t]) => WORDS[symptom].test(t)).slice(0, 2) : [])
