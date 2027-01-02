// Bitki Doktoru'nun bilgi tabanı.
// Tek bir cevap sonucu belirlemez: belirtinin yeri ve dokusu, toprağın nemi, bitkinin yaşadığı ortam, türü ve mevsim
// ayrı ayrı puan verir; en çok puan alan üç neden gösterilir. Aynı belirti kuru toprakta susuzluk, loş köşede ışıksızlık olabilir.
// Kaynaklar: RHS "Leaf damage on houseplants"; Maryland Üniversitesi "Diagnose indoor plant problems"; Illinois Üniversitesi
// "Troubleshooting houseplants"; Kaliforniya Üniversitesi (UC IPM) "Houseplant problems"; Missouri Botanik Bahçesi; Iowa State.
// Böcek ilacı önermeyin: bitki koruma ürünlerinin internetten tanıtımı yasaktır.

export const SYMPTOMS = [
  ['sari', 'Yapraklar sararıyor', 'Yeşil solup sarıya dönüyor'],
  ['uc', 'Yaprak uçları kahverengi', 'Uçlar ya da kenarlar kuruyor'],
  ['sarkik', 'Yapraklar sarkıyor', 'Bitki yorgun ve pörsük duruyor'],
  ['leke', 'Yapraklarda leke var', 'Kahverengi, koyu ya da soluk lekeler'],
  ['dokuluyor', 'Yaprak döküyor', 'Yapraklar kendiliğinden düşüyor'],
  ['ciliz', 'Uzayıp seyrekleşti', 'Saplar ince, yaprak araları açık'],
  ['bocek', 'Böcek ya da ağ gördüm', 'İnce ağ, yapışkanlık, küçük sinekler'],
  ['buyumuyor', 'Hiç büyümüyor', 'Aylardır yeni yaprak vermedi'],
]

// Her belirtinin ayırt edici sorusu: [kimlik, cevap, açıklama, { neden: puan }]
export const DETAILS = {
  sari: ['Hangi yapraklar sararıyor?', 'Sararmanın nereden başladığı, nedenin en güçlü ipucudur.', [
    ['altbir', 'En alttaki bir iki yaprak', 'Geri kalanı yeşil ve diri', { dogal: 7, besin: 2, azisik: 2, susuzluk: 1, fazlasu: 1 }],
    ['altcok', 'Alttan yukarı doğru çoğu', 'Önce yaşlı yapraklar soldu', { besin: 4.5, azisik: 4, susuzluk: 3, fazlasu: 3, kokdar: 2.5, degisim: 1 }],
    ['yeni', 'En çok yeni yapraklar', 'Yaprak sarı, damarları yeşil kalıyor', { demir: 7, su: 2, fazlasu: 2, azisik: 1 }],
    ['hepsi', 'Eski yeni hepsi birden', 'Yapraklar yumuşak, kolayca kopuyor', { fazlasu: 5, soguk: 3.5, degisim: 2 }],
    ['benek', 'İnce ince noktalar hâlinde', 'Yaprak uzaktan mat ve tozlu görünüyor', { kirmizi: 7, trips: 4, cokgunes: 2 }],
  ]],
  uc: ['Kuruyan yer nasıl?', 'Dokunun: gevrek mi, yumuşak mı?', [
    ['ince', 'Yalnızca uçlar, kuru ve ince', 'Yaprağın geri kalanı sağlıklı', { kuruhava: 5, su: 5, susuzluk: 2 }],
    ['kenar', 'Kenar boyunca kuru ve gevrek', 'Dokununca çıtırdıyor', { susuzluk: 4.5, su: 3.5, kuruhava: 3.5, soguk: 1 }],
    ['yumusak', 'Koyu ve yumuşak', 'Çevresinde sarı bir halka var', { fazlasu: 5.5, leke: 4, soguk: 2 }],
    ['cam', 'Yalnızca pencereye bakan taraf', 'Diğer tarafı sağlıklı', { cokgunes: 5, soguk: 5 }],
  ]],
  sarkik: ['Sarkan yaprak nasıl?', 'Yaprağı ve gövdenin dibini hafifçe sıkın.', [
    ['gevrek', 'İnce, kuru ya da kıvrık', 'Saksı da çok hafif geliyor', { susuzluk: 6, kuruhava: 2, kokdar: 2 }],
    ['yumusak', 'Yumuşak; gövdenin dibi de yumuşak', 'Toprak kötü kokuyor olabilir', { fazlasu: 8, soguk: 2 }],
    ['ogle', 'Öğlen sarkıyor, akşam toparlanıyor', 'Güneş çekilince düzeliyor', { sicak: 7, susuzluk: 3, kokdar: 1.5 }],
    ['ani', 'Taşındıktan ya da eve geldikten sonra', 'Öncesinde sağlıklıydı', { degisim: 6, soguk: 3, susuzluk: 1.5 }],
    ['ince', 'Saplar uzun ve ince, taşıyamıyor', 'Işığa doğru eğiliyor', { azisik: 7 }],
  ]],
  leke: ['Leke neye benziyor?', 'En yakın olanı seçin; yaprağın altına da bakın.', [
    ['soluk', 'Soluk, kuru ve kâğıt gibi', 'Güneşin vurduğu yaprakta', { cokgunes: 7, su: 1 }],
    ['halka', 'Kahverengi, çevresi sarı halkalı', 'Yuvarlak ve giderek çoğalıyor', { leke: 7, fazlasu: 2.5 }],
    ['kara', 'Siyahımsı, ıslak gibi', 'Soğuk bir geceden sonra ya da cama değen yerde', { soguk: 7, fazlasu: 2 }],
    ['nokta', 'Sayısız minik soluk nokta', 'Yaprağın rengi matlaştı', { kirmizi: 7, trips: 5 }],
    ['kabarik', 'Yaprak altında kabarık, mantarımsı', 'Dokununca pürtüklü', { odem: 8, fazlasu: 2 }],
    ['kabuk', 'Kazıyınca çıkan kahverengi kabuk', 'Çevresi yapışkan', { bit: 8 }],
  ]],
  dokuluyor: ['Yapraklar nasıl düşüyor?', 'Yerdeki bir yaprağı elinize alın.', [
    ['yesil', 'Hâlâ yeşilken, birden', 'Birkaç günde çok sayıda', { degisim: 5.5, soguk: 5, susuzluk: 1.5, fazlasu: 1 }],
    ['sari', 'Önce sararıp sonra', 'Alttan yukarı doğru', { azisik: 4, besin: 3.5, fazlasu: 3, susuzluk: 2.5, kokdar: 2 }],
    ['kuru', 'Kuruyup gevredikten sonra', 'Elde ufalanıyor', { susuzluk: 5, kuruhava: 4, sicak: 1.5 }],
    ['tek', 'Ara sıra, yalnızca en alttaki', 'Tepesi sağlıklı ve yeni yaprak veriyor', { dogal: 8, azisik: 1 }],
  ]],
  ciliz: ['Bitkinin genel hâli nasıl?', 'Yeni yapraklara ve gövdenin yönüne bakın.', [
    ['egik', 'Pencereye doğru eğiliyor', 'Yaprak araları giderek açılıyor', { azisik: 8 }],
    ['kucuk', 'Yeni yapraklar küçük ve soluk', 'Eskiler daha iri ve koyu', { azisik: 4.5, besin: 4.5, kokdar: 2 }],
    ['ciplak', 'Alt gövde çıplak, tepesi sağlıklı', 'Yıllar içinde böyle oldu', { dogal: 5, azisik: 3.5 }],
  ]],
  bocek: ['Ne gördünüz?', 'Yaprakların altına telefonunuzun ışığıyla bakın.', [
    ['ag', 'İnce ağ ve minik noktalar', 'Yaprak altında ve sap aralarında', { kirmizi: 10 }],
    ['pamuk', 'Pamuk gibi topak ya da kahverengi kabuk', 'Yapraklar yapış yapış', { bit: 10 }],
    ['sinek', 'Toprakta uçuşan küçük sinekler', 'Saksıya dokununca havalanıyorlar', { sinek: 10 }],
    ['gumus', 'Gümüşi çizgiler, siyah noktacıklar', 'İnce uzun, çok küçük böcekler', { trips: 10 }],
  ]],
  buyumuyor: ['Bitki nasıl görünüyor?', 'Büyümemek her zaman hastalık değildir.', [
    ['diri', 'Yaprakları diri ve yeşil', 'Yalnızca yeni yaprak yok', { azisik: 4, besin: 2.5, kokdar: 2.5, dinlenme: 1 }],
    ['soluk', 'Yeni yaprak çıkıyor ama küçük ve soluk', 'Eskiler daha koyu', { azisik: 4.5, besin: 4.5, kokdar: 2 }],
    ['kok', 'Toprak çok çabuk kuruyor', 'Kökler dipten görünüyor', { kokdar: 8, susuzluk: 2 }],
    ['kararan', 'Yeni sürgün kararıp kuruyor', 'Açılmadan bozuluyor', { fazlasu: 4, soguk: 3.5, kuruhava: 3 }],
  ]],
}

export const SOILS = [
  ['kuru', 'Kupkuru', 'Parmağım temiz çıktı, toprak dağılıyor.'],
  ['nemli', 'Hafif nemli', 'Serin ve biraz yapışkan. Olması gereken budur.'],
  ['islak', 'Çamur gibi ıslak', 'Parmağım çamurlandı, günlerdir kurumuyor.'],
  ['emin', 'Emin değilim', 'Az önce suladım ya da bakamıyorum.'],
]
const SOIL_POINTS = {
  kuru: { susuzluk: 3.5, kokdar: 1, kuruhava: 0.5, sicak: 0.5, fazlasu: -6, leke: -1, odem: -3, sinek: -1 },
  nemli: { susuzluk: -4, fazlasu: -2.5 },
  islak: { fazlasu: 3, odem: 1, sinek: 1, leke: 1, azisik: 0.5, susuzluk: -7, kokdar: -2, sicak: -1 },
  emin: {},
}

// Ortam: birden çok seçilebilir.
export const PLACES = [
  ['yeni', 'Yeni geldi ya da yeri değişti', 'Son bir ay içinde', { degisim: 4 }],
  ['los', 'Pencereden uzakta duruyor', 'Gündüz bile ışık az', { azisik: 3.5, fazlasu: 0.5, cokgunes: -6, sicak: -6, dogal: -1 }],
  ['gunes', 'Öğle güneşi vuruyor', 'Yapraklara doğrudan', { cokgunes: 3.5, sicak: 3.5, susuzluk: 0.5, azisik: -6 }],
  ['petek', 'Petek ya da klima yakınında', 'Sıcak, kuru hava üflüyor', { kuruhava: 3.5, kirmizi: 1.5, susuzluk: 1, sicak: 1 }],
  ['soguk', 'Cereyanda ya da soğuk cam kenarında', 'Kapı önü, açık pencere', { soguk: 4 }],
  ['besinli', 'Sık ya da bolca besin verdim', 'Önerilenden fazla olabilir', { su: 4, besin: -6, demir: -1 }],
  ['besinsiz', 'Bir yıldan uzun süredir aynı toprakta', 'Hiç besin almadı', { besin: 3, kokdar: 2, demir: 1, su: -0.5 }],
]

export const CAUSES = {
  fazlasu: {
    title: 'Fazla su almış',
    why: 'Toprak uzun süre ıslak kalınca kökler hava alamaz ve suyu çekemez. Bu yüzden bitki ıslak toprakta bile susuz gibi görünür.',
    check: 'İç saksıyı kaldırıp köklere bakın: sağlıklı kök açık renkli ve diridir. Koyu, yumuşak ve kötü kokan kök fazla suyu doğrular.',
    steps: ['Haznede kalan suyu boşaltın ve toprak kuruyana kadar yeniden doldurmayın.', 'Bitkiyi aydınlık ama öğle güneşi almayan bir yere koyun; toprak daha çabuk kurur.', 'Tamamen sararan ya da yumuşayan yaprakları temiz bir makasla kesin.', 'Köklerin çoğu koyu ve yumuşaksa çürüyen kısımları kesip taze toprağa alın. Emin olamazsanız bize fotoğrafını gönderin.'],
    time: 'Kökler sağlamsa birkaç hafta içinde toparlanır. Sararan yaprak yeniden yeşermez; yeni yapraklara bakın.',
  },
  susuzluk: {
    title: 'Susuz kalmış',
    why: 'Toprak tamamen kurumuş. Bitki su kaybetmemek için yapraklarını indirir, sonra kenarlarından başlayarak kurutur.',
    check: 'Saksıyı kaldırın: susuz bitki şaşırtıcı derecede hafiftir. Toprak saksının kenarından da ayrılmış olabilir.',
    steps: ['Hazneyi oda sıcaklığındaki suyla doldurun.', 'Toprak çok kuruduysa üstten de bir kez, yavaş yavaş sulayın: kupkuru toprak fitilden suyu zor çeker.', 'Bitkiyi birkaç saat doğrudan güneşten uzak tutun.', 'Bir daha unutmamak için bakım rehberindeki “Takvimime ekle” düğmesini kullanın.'],
    time: 'Sarkan yapraklar çoğu zaman bir gün içinde doğrulur. Kuruyan kısımlar düzelmez, makasla alabilirsiniz.',
  },
  azisik: {
    title: 'Işığı az geliyor',
    why: 'Az ışıkta bitki besinini yeterince üretemez. Önce alt yapraklarından vazgeçer, sonra pencereye doğru uzanır; yeni yaprakları küçülür.',
    check: 'Öğle vakti elinizi bitkinin üstünde tutun. Yaprağa düşen gölge belli belirsizse ışık azdır.',
    steps: ['Bitkiyi pencereye bir iki metre yaklaştırın; öğle güneşi doğrudan vurmasın.', 'Yapraklarının tozunu nemli bezle alın, ışığı daha iyi tutar.', 'Dengeli büyümesi için saksıyı ayda bir çeyrek tur çevirin.', 'Az ışıkta toprak geç kurur; hazneyi her zamankinden seyrek doldurun.'],
    time: 'Uzamış saplar kısalmaz ama bir iki ay içinde gelen yeni yapraklar daha sık ve güçlü olur.',
  },
  cokgunes: {
    title: 'Güneş yanığı',
    why: 'Camın arkasındaki sert öğle güneşi yaprakta soluk, sonra kahverengileşen kuru lekeler bırakır. Loş bir yerden birden güneşe alınan bitkilerde sık görülür.',
    check: 'Lekeler yalnızca güneşe bakan yapraklardaysa ve gölgede kalanlar temizse neden güneştir.',
    steps: ['Bitkiyi pencereden bir iki adım geri çekin ya da araya tül perde koyun.', 'Güneşe alıştıracaksanız bunu bir iki haftaya yayın.', 'Çok zarar gören yaprakları kesin, hafif lekeli olanlar kalabilir.'],
    time: 'Lekeler kaybolmaz ama büyümez de. Yeni yapraklar temiz çıkıyorsa sorun çözülmüştür.',
  },
  sicak: {
    title: 'Öğle sıcağı yoruyor',
    why: 'Güçlü güneşte yapraklar, köklerin çekebildiğinden hızlı su kaybeder. Bitki kendini korumak için öğlen sarkar, serinleyince toparlanır.',
    check: 'Aynı bitkiye akşam bakın. Su vermeden doğrulduysa neden susuzluk değil, sıcaktır.',
    steps: ['Öğle saatlerinde araya tül perde koyun ya da bitkiyi bir iki adım geri çekin.', 'Yalnızca sarktığı için sulamayın; önce toprağa bakın.', 'Hazneyi sıcak günlerde daha sık kontrol edin.'],
    time: 'Yeri değişince bir iki gün içinde sarkma biter.',
  },
  kuruhava: {
    title: 'Hava çok kuru',
    why: 'Kalorifer ve klima havayı kurutur. Su yaprağın ucuna yetişemeden buharlaşır ve uçlar kurur.',
    check: 'Uçlar ince ve kuru, toprağın nemi yerinde, sorun da kışın kaloriferle başladıysa neden büyük ihtimalle havadır.',
    steps: ['Bitkiyi petekten, klimadan ve sıcak hava üfleyen yerlerden uzaklaştırın.', 'Diğer bitkilerle yan yana koyun ya da yanına su dolu bir çakıl tepsisi yerleştirin.', 'Kuru uçları, yeşil kısma girmeden yaprağın biçimine uygun kesin.'],
    time: 'Kuruyan uç yeşermez. Yeni yaprakların ucu yeşil kalıyorsa yeri doğrudur.',
  },
  su: {
    title: 'Toprakta tuz ve kireç birikmiş',
    why: 'Kireçli, florürlü musluk suyu ve fazla besin zamanla toprakta birikir, en çok da yaprak uçlarını yakar.',
    check: 'Toprağın üstünde ya da saksının kenarında beyaz bir kabuk arayın.',
    steps: ['Beyaz kabuk varsa toprağın üstünden ince bir tabaka alıp taze toprakla değiştirin.', 'İç saksıyı lavaboya alın, üstten bol suyla yavaşça yıkayın ve iyice süzülmesini bekleyin; biriken tuz akar.', 'Bundan sonra yağmur suyu ya da arıtılmış su kullanın. Suyu bekletmek kireci ve florürü gidermez.', 'Besin veriyorsanız bir sonraki dozu atlayın.'],
    time: 'Birkaç hafta içinde yeni uçların sağlıklı kaldığını görürsünüz.',
  },
  besin: {
    title: 'Besini azalmış',
    why: 'Toprağın besini zamanla tükenir. Bitki azotu yaşlı yapraklarından alıp yenilere taşır; bu yüzden sararma alttan başlar, büyüme yavaşlar.',
    check: 'Aynı toprakta bir yılı geçtiyse ve son aylarda besin almadıysa bu ihtimal güçlenir.',
    steps: ['Önce ışığın ve suyun yerinde olduğundan emin olun; sorun oradaysa besin çözüm olmaz.', 'Bitki size geleli 3 ay olduysa mart–eylül arasında iki ayda bir sıvı besin verin: ilk yıl etiketteki dozun dörtte biri, sonra yarısı. Önce bir şişede suyla karıştırın, sonra hazneye dökün.', 'Kışın besin vermeyin, ilkbaharı bekleyin.', 'Toprağı iki yıldan eskiyse ilkbaharda yenileyin.'],
    time: 'Yeni yapraklar üç dört haftada daha koyu yeşil gelir. Sararan eski yapraklar düzelmez.',
    link: ['Bitki besinini görün', '/toprak-ve-bakim'],
  },
  demir: {
    title: 'Demiri alamıyor',
    why: 'Yeni yapraklar sarı, damarları yeşil kalıyorsa bitki demir gibi mineralleri çekemiyordur. Çoğu zaman toprakta demir vardır; kireçli su ya da ıslak kökler almasını engeller.',
    check: 'Yeni bir yaprağı ışığa tutun: ince yeşil bir ağ ve sarı zemin görüyorsanız doğru yoldasınız.',
    steps: ['Sulamada yağmur suyu ya da arıtılmış suya geçin.', 'Toprak ıslaksa kurumasını bekleyin; sağlıklı kök demiri kendisi alır.', 'Toprak eskiyse ilkbaharda taze toprakla yenileyin.', 'Düzelmezse bize yaprağın yakın bir fotoğrafını gönderin.'],
    time: 'Sonuç yeni yapraklarda görülür; bir iki ay sabır ister.',
  },
  degisim: {
    title: 'Yeni yerine alışıyor',
    why: 'Yolculuk, taşınma ve ışık değişikliği bitkiyi yorar. İlk haftalarda birkaç yaprak dökmesi olağandır.',
    check: 'Sorun son bir ay içindeki taşınma, eve gelme ya da saksı değişiminden sonra mı başladı?',
    steps: ['Bitkiye uygun ışığı alan bir yer seçin ve yerini bir daha değiştirmeyin.', 'Fazladan su ve besin vermeyin.', 'İki üç hafta bekleyin, yalnızca dökülen yaprakları toplayın.'],
    time: 'Çoğu bitki iki ila dört haftada alışır. Dökülme artarak sürüyorsa bize yazın.',
  },
  soguk: {
    title: 'Üşümüş ya da cereyanda kalmış',
    why: 'Salon bitkileri tropik kökenlidir. Soğuk cam kenarı, açık pencere ve kapı önü yaprakların kararmasına ve birden dökülmesine yol açabilir. Belirti bir haftaya kadar gecikebilir.',
    check: 'Zarar cama ya da kapıya bakan taraftaysa ve soğuk bir geceden sonra başladıysa neden soğuktur.',
    steps: ['Bitkiyi pencere, kapı ve klima cereyanından uzaklaştırın; yaprakları cama değmesin.', 'Gece de 15 °C’nin altına düşmeyen bir yerde tutun.', 'Hazneye buz gibi değil, oda sıcaklığında su koyun.', 'Toprağı ıslak tutmayın; soğukta ıslak kalan kök çürür.'],
    time: 'Kararan yaprak düzelmez. Sıcak ve sabit bir yerde yeni yapraklar sağlıklı gelir.',
  },
  leke: {
    title: 'Yaprak lekesi hastalığı olabilir',
    why: 'Mantar ve bakteriler, uzun süre ıslak kalan yaprakta çevresi sarı halkalı koyu lekeler yapar. Havasız köşelerde daha kolay yayılır.',
    check: 'Lekeyi telefonunuzla her gün çekin. Büyüyor ve çoğalıyorsa bulaşıcıdır; aynı kalıyorsa eski bir zarardır.',
    steps: ['Lekeli yaprakları temiz bir makasla kesip çöpe atın; makası her kesimden sonra silin.', 'Yapraklara su püskürtmeyi bırakın, suyu yalnızca hazneden verin.', 'Bitkiyi hava alan, aydınlık bir yere koyun; diğerlerine değmesin.', 'Çoğalmaya devam ederse bize yakın bir fotoğraf gönderin.'],
    time: 'Lekeler silinmez. İki üç hafta yeni leke çıkmazsa durmuş demektir.',
  },
  odem: {
    title: 'Yaprak hücreleri fazla suyla şişmiş',
    why: 'Kökler, yaprağın buharlaştırabildiğinden hızlı su çekince yaprak altında mantarımsı kabarcıklar oluşur. Buna ödem denir; bulaşıcı değildir.',
    check: 'Kabarcık kazıyınca çıkmıyor ve yapışkanlık yoksa böcek değil, ödemdir.',
    steps: ['Hazneyi doldurmadan önce toprağın üstünün kurumasını bekleyin.', 'Bitkiyi hava alan, daha aydınlık bir yere koyun.', 'Kabarcıklı yaprakları kesmeyin; bitki onları kullanmaya devam eder.'],
    time: 'Eski kabarcıklar kalır, yeni yapraklar düzgün çıkar.',
  },
  kirmizi: {
    title: 'Kırmızı örümcek olabilir',
    why: 'Gözle zor seçilen bu zararlı sıcak ve kuru havada hızla çoğalır. Yaprağın özsuyunu emdiği her yerde minik soluk bir nokta bırakır, ilerleyince ince ağ örer.',
    check: 'Yaprağın altına beyaz bir kâğıt tutup hafifçe vurun. Kâğıda düşen noktalar yürüyorsa kırmızı örümcektir.',
    steps: ['Bitkiyi diğer bitkilerden ayırın.', 'Duşta yaprakların özellikle altını ılık suyla iyice yıkayın.', 'Petek ve klimadan uzaklaştırın, çevresinin nemini artırın.', 'Üç dört günde bir yıkamayı tekrarlayın, en az üç hafta sürdürün.'],
    time: 'Düzenli yıkamayla üç dört haftada azalır. Yayılıyorsa beklemeyin, bize yazın.',
  },
  bit: {
    title: 'Unlu bit ya da kabuklu bit olabilir',
    why: 'Pamuk gibi topaklar unlu biti, kahverengi küçük kabuklar kabuklu biti düşündürür. İkisi de özsu emer ve yaprakta yapışkan bir sıvı bırakır.',
    check: 'Tırnağınızla hafifçe kazıyın. Topak ya da kabuk yerinden çıkıyorsa böcektir.',
    steps: ['Bitkiyi diğer bitkilerden ayırın.', 'Topakları ve kabukları nemli bir bezle ya da pamuklu çubukla tek tek silin; sap aralarını unutmayın.', 'Yaprakların iki yüzünü ılık suyla yıkayın.', 'Haftada bir kontrol edip silmeyi tekrarlayın.'],
    time: 'Birkaç hafta sabırla temizlemek gerekir. Çoğalıyorsa bize yakın bir fotoğraf gönderin.',
  },
  trips: {
    title: 'Trips olabilir',
    why: 'İnce uzun, çok küçük böceklerdir. Yaprak yüzeyini kazıyarak beslenir; geride gümüşi izler ve siyah noktacıklar kalır.',
    check: 'Yeni yaprakların arasına bakın. Silkeleyince ince, açık ya da koyu renkli küçük böcekler kıpırdıyorsa tripstir.',
    steps: ['Bitkiyi diğer bitkilerden ayırın.', 'En çok zarar gören yaprakları kesip ağzı kapalı poşetle atın.', 'Kalan yaprakların iki yüzünü ılık suyla yıkayın.', 'Üç dört günde bir tekrarlayın ve yeni yaprakları izleyin.'],
    time: 'İnatçıdır, bir ayı bulabilir. Yeni yapraklar da iz taşıyorsa bize yazın.',
  },
  sinek: {
    title: 'Toprak sineği',
    why: 'Bu küçük sinekler nemli toprağın üstüne yumurtlar. Yetişkin bitkiye pek zarar vermezler ama toprağın üstünün hiç kurumadığını haber verirler.',
    check: 'Toprağın yanına sarı yapışkan bir kart koyun. Birkaç günde üzerinde sinek toplanıyorsa kaynağı bu saksıdır.',
    steps: ['Toprağın üst 3–5 santimi kuruyana kadar hazneyi doldurmayın.', 'Yere düşen yaprakları toprağın üstünden toplayın.', 'Toprağın üstünü ince bir taş tabakasıyla örtün.', 'Yumurtadan çıkanlar için kuru tutmayı üç dört hafta sürdürün.'],
    time: 'Üstü kuru kalan toprakta üç dört haftada kaybolurlar.',
  },
  dogal: {
    title: 'Doğal yaprak yenilenmesi',
    why: 'En alttaki yaşlı yapraklar ömrünü tamamlar; bitki gücünü yenilere verir. Bu bir hastalık değildir.',
    check: 'Tepedeki yapraklar diri ve yeşilse, ayda bir ikiden fazla yaprak gitmiyorsa her şey yolundadır.',
    steps: ['Tamamen sararan yaprağı dipten kesin.', 'Bakımınıza aynen devam edin; fazladan su ya da besin vermeyin.'],
    time: 'Beklemenize gerek yok. Aynı anda çok sayıda yaprak sararırsa yeniden muayene edin.',
  },
  dinlenme: {
    title: 'Kış dinlenmesinde',
    why: 'Günler kısalınca salon bitkilerinin çoğu büyümeyi yavaşlatır ya da durdurur. Yaprakları diriyse sağlıklıdır.',
    check: 'Yapraklar diri, gövde sağlam ve mevsim sonbahar ya da kışsa bu duraklama olağandır.',
    steps: ['Besin vermeyin, hazneyi ancak toprağın üstü kuruyunca doldurun.', 'Pencereye biraz yaklaştırın, yapraklarının tozunu alın.', 'Mart ayını bekleyin.'],
    time: 'İlkbaharda günler uzayınca yeni sürgünler başlar.',
  },
  kokdar: {
    title: 'Kökleri saksıya sığmıyor',
    why: 'Kökler saksıyı doldurduysa toprak çabuk kurur, bitki büyüyecek yer ve besin bulamaz.',
    check: 'İç saksıyı kaldırın. Kökler tabandan taşıyor ya da toprağı sıkı bir yumak gibi sarıyorsa yeri dardır.',
    steps: ['Mart–mayıs arasında bir boy büyük saksıya geçirin; çok büyüğü toprağı uzun süre ıslak tutar.', 'O zamana kadar hazneyi daha sık kontrol edin.', 'Saksı değişiminden sonraki ilk ay besin vermeyin.'],
    time: 'Saksı değişiminden sonra birkaç haftada yeni büyüme görülür.',
    link: ['Saksı Değişim Paketi', '/saksi-degisimi'],
  },
}

const text = (guide) => (guide ? [...guide.problems, ...guide.faq].flat().concat(guide.water, guide.climate).join(' ') : '')
// Türün kendi eğilimi: kuraklığa dayanıklı olan fazla sudan, kirece duyarlı olan musluk suyundan daha kolay etkilenir.
function plantPoints(guide) {
  if (!guide) return []
  const t = text(guide), out = []
  if (guide.dry) out.push(['Bu tür kuru toprağı sever, fazla suya duyarlıdır', { fazlasu: 1, susuzluk: -1.5, kuruhava: -2 }])
  if (/kireç|florür/i.test(t)) out.push(['Bu tür kirece ve florüre duyarlıdır', { su: 1.5 }])
  if (/nemi sever|yüksek nem|nemli havayı sever/i.test(guide.climate)) out.push(['Bu tür nemli havayı sever', { kuruhava: 1 }])
  if (/taşınma|yer değişikliği/i.test(t)) out.push(['Bu tür yer değişikliğine duyarlıdır', { degisim: 1.5 }])
  if (/kırmızı örümcek/i.test(t)) out.push(['Bu türde kırmızı örümcek sık görülür', { kirmizi: 1 }])
  if (/eskisi gidiyor/i.test(t)) out.push(['Bu tür yeni yaprak verirken eskisini bırakır', { dogal: 2 }])
  if (/[cd]/.test(guide.spots)) out.push(['', { azisik: -1, cokgunes: 1 }])
  else out.push(['Bu tür bol ışık ister', { azisik: 1 }])
  return out
}

// Döner: { list: [{ id, score, reasons }], sure } — sure: 'guclu' | 'olasi' | 'yakin'
export function diagnose({ symptom, detail, soil, places = [], guide = null, date = new Date() }) {
  const options = DETAILS[symptom][2]
  const chosen = options.find(([id]) => id === detail)
  // Yalnızca bu belirtiyi yapabilen nedenler yarışır: ortam, ilgisiz bir nedeni öne çıkaramaz.
  const possible = new Set(options.flatMap(([, , , p]) => Object.keys(p)))
  const board = new Map()
  const give = (label, points) => Object.entries(points).forEach(([id, n]) => {
    if (!possible.has(id)) return
    const row = board.get(id) ?? { id, score: 0, reasons: [] }
    row.score += n
    if (n > 0 && label) row.reasons.push([label, n])
    board.set(id, row)
  })
  give(chosen[1], chosen[3])
  const s = SOILS.find(([id]) => id === soil)
  give(`Toprak ${s[1].toLocaleLowerCase('tr-TR')}`, SOIL_POINTS[soil])
  PLACES.filter(([id]) => places.includes(id)).forEach(([, t, , p]) => give(t, p))
  plantPoints(guide).forEach(([t, p]) => give(t, p))
  const m = date.getMonth()
  if (m >= 9 || m <= 1) give('Günlerin kısaldığı aylardayız', { ...(detail === 'diri' && { dinlenme: 5.5 }), kuruhava: 0.5, azisik: 0.5, soguk: 0.5, besin: -1, cokgunes: -1, sicak: -1 })
  else give('', { dinlenme: -9, cokgunes: 0.5, sicak: 0.5, soguk: -1 })
  // Ayrıntıda hiç geçmeyen neden, ancak ortamdan güçlü destek alırsa listeye girer.
  const all = [...board.values()].filter((r) => r.score >= 2.5).sort((a, b) => b.score - a.score)
  if (!all.length) all.push([...board.values()].sort((a, b) => b.score - a.score)[0])
  const list = all.filter((r, i) => !i || r.score >= all[0].score * 0.4).slice(0, 3).map((r) => ({ ...r, reasons: r.reasons.sort((a, b) => b[1] - a[1]).slice(0, 4).map(([t]) => t) }))
  const gap = list.length > 1 ? list[0].score - list[1].score : 9
  return { list, sure: gap < 1.5 ? 'yakin' : list[0].score >= 7 && gap >= 2.5 ? 'guclu' : 'olasi' }
}

// Bitkinin kendi rehberinde bu belirtiye uyan notlar. Sonuçla çelişen sulama notu gösterilmez.
const WORDS = {
  sari: /sarar/i, uc: /uçlar|uçları|kenar/i, sarkik: /sark|düştü|yumuşak|devril|kıvrıl|kırış/i, leke: /leke|nokta/i,
  dokuluyor: /dök/i, ciliz: /uzay|seyrek|arası açıldı|çıplak|soluk/i, bocek: /ağ var|ince ağ|yapış/i, buyumuyor: /yeni dal|uzamıyor|açılmakta|çiçek açmıyor/i,
}
export const notesFor = (guide, symptom, main) => (guide ? [...guide.problems, ...guide.faq].filter(([t, x]) => WORDS[symptom].test(t) && (main === 'fazlasu' || !/fazla su|ıslak/i.test(x))).slice(0, 2) : [])
