// Ürün metinlerinin gözden geçirilmiş hâli: "siz" dili ve kaynaklarla doğrulanmış bilgiler.
// Anahtar, panelde duran ESKİ metnin kısa özetidir. Panelde o metin değiştirilirse anahtar artık tutmaz
// ve panele yazdığınız metin olduğu gibi görünür: son söz her zaman admin panelinindir.
const clean = (s) => s.replace(/\r/g, '').trim().replace(/'/g, '’')
const hash = (s) => { let h = 5381; for (const c of s) h = ((h * 33) ^ c.codePointAt(0)) >>> 0; return h.toString(36) }

const revised = {
  'g416y5': 'Geniş, yarıklı yapraklarıyla salonunuzun boş köşesini tek başına doldurur.',
  'd0fa4s': `Bakımı kolay, yeni başlayanlara uygundur
Büyüdükçe yeni yaprakları daha çok yarılır
Tırmanmayı sever, destek çubuğuyla daha dik büyür`,
  'p8it47': 'Dik yaprakları ve sakin duruşuyla evinizin en az ilgi isteyen bitkisi.',
  '1jeqn01': `Bakımı çok kolay, ilk bitkisini alanlar için idealdir
Az ışıklı odalara uyum sağlar
Dik büyür, dar köşelere sığar`,
  'oamwu3': 'Tropik Batı Afrika’dan, Nijerya’dan Kongo’ya uzanan bölgeden gelir. Doğada kayalık alanlarda ve kurak savanlarda yetişir; suyu kalın yapraklarında depoladığı için susuzluğa dayanıklıdır. Adını kılıcı andıran sivri yapraklarından alır.',
  '1tymwaf': 'Aydınlık ama doğrudan güneş almayan yerleri sever; sabah güneşini de sorunsuz alır. Az ışıkta da yaşar, yalnızca daha yavaş büyür.',
  'crldcg': `Bakımı çok kolay, unutkanlığı affeder
Ofisler ve az ışıklı odalar için idealdir
Yavaş büyür, formunu uzun süre korur`,
  '1dju474': 'Minik şemsiyeleri andıran yapraklarıyla odanıza neşeli bir yeşillik katar.',
  'myb2sb': `Bakımı kolay, yeni başlayanlara uygundur
Budandıkça dallanır ve dolgunlaşır
Şemsiye bitkisi olarak da bilinir`,
  '1l6x103': `Saksısında tek gövde bulunur
Bakımı kolay, susuzluğa dayanıklıdır
Güneş alan köşeler için idealdir`,
  '4ozi4b': 'Bol ışık ister; sabah ya da akşam güneşini sever. Loş yerlerde yaprakları seyrekleşir ve sararabilir.',
  'f3lye3': 'Farklı boyda iki gövdesiyle köşenize doğal bir hareket katar.',
  'o0q7ya': `Saksısında iki gövde bulunur
Bakımı kolay, susuzluğa dayanıklıdır
Güneş alan köşeler için idealdir`,
  '1xo4605': 'Yarıklı yapraklarıyla odanıza tropik bir hava katar. Sehpa ve konsol yanına çok yakışır.',
  '1w7387u': 'Dolgun dalları ve şemsiye yapraklarıyla salonunuza küçük bir ağaç havası verir.',
  '1jmattk': 'İnce, zarif yapraklarıyla odanıza tatil havası getirir.',
  '1d39bye': `Kedi ve köpekler için zehirli değildir
Nemli ortamı sever; kuru havada yaprak uçları kahverengileşebilir
Salona ve aydınlık çalışma odalarına yakışır`,
  '1qnypwn': 'Madagaskar’dan gelir. Doğada dipten çok sayıda gövde vererek küme hâlinde büyür. Kavisli yaprakları kelebek kanadını andırdığı için kelebek palmiyesi, sarımsı gövdeleri yüzünden de altın kamış palmiyesi diye anılır.',
  '1mmnulb': 'Parlak ama dolaylı ışık ister. Doğrudan öğle güneşi yapraklarını sarartabilir. Loş odalarda zayıflar; pencereye yakın bir yer seçin.',
  'sue4vq': 'Gösterişli, dolgun yapraklarıyla salonunuzu tropik bir bahçeye çevirir.',
  '5jc5er': 'Beyaz çiçekleri ve parlak yapraklarıyla evinize sakin bir zarafet katar.',
  '1xumsa7': `Bakımı kolay; susayınca yapraklarını eğerek haber verir
Az ışıkta yaşar, aydınlıkta daha çok çiçek açar
Anlamlı ve uzun ömürlü bir hediyedir`,
  '19eehl1': 'Kolombiya ve Venezuela’nın nemli tropik ormanlarından gelir; doğada ağaçların gölgesinde, orman tabanında yetişir. Beyaz bayrağa benzeyen kısmı aslında çiçek değil, çiçek başağını saran özel bir yapraktır. Barış çiçeği adını da bu görünümünden alır.',
  '1ydauev': 'Dolaylı ışığı sever, az ışığa da uyum sağlar. Çiçek açması için aydınlık bir yer seçin. Doğrudan güneş yapraklarını yakabilir.',
  '1m18xgz': 'İki güçlü gövdesiyle salonunuzun aydınlık köşesinde hemen göze çarpar.',
  '1id6m42': `Saksısında üç gövde bulunur
Bakımı kolay, susuzluğa dayanıklıdır
Güneş alan köşeler için idealdir`,
  '8d3f6q': `Saksısında tek gövde bulunur
Bakımı kolay, yeni başlayanlara uygundur
İnce yapısıyla dar köşelere sığar`,
  'brfqya': 'Parlak dolaylı ışıkta en güzel hâlini alır, orta ışığa da uyum sağlar. Doğrudan öğle güneşi yapraklarını yakabilir.',
  'g7hix3': 'Yan yana yükselen iki ince gövdesiyle odanıza hafif ve modern bir hava verir.',
  'ku7xyr': `Saksısında iki gövde bulunur
Bakımı kolay, yeni başlayanlara uygundur
İnce yapısıyla dar köşelere sığar`,
  'igjy5f': `Saksısında üç gövde bulunur
Bakımı kolay, yeni başlayanlara uygundur
Yukarı doğru büyür, boş köşeleri doldurur`,
  'onmemq': `Saksısında üç gövde bulunur
Bakımı kolay, ofisler için idealdir
Yavaş büyür, formunu uzun süre korur`,
  '15xb0eh': 'Muz yaprağını andıran geniş yapraklarıyla odanıza tropik bir esinti getirir.',
  'y88qko': `Saksısında iki bitki bulunur
Beyaz cennet kuşu olarak da bilinir
Yapraklarının zamanla yarılması doğaldır`,
  '1ijs0vq': 'Bol ışık ister; sabah ya da akşam güneşini sever. Pencereye yakın bir yer seçin. Loş odalarda büyümesi yavaşlar.',
  'oaxp8g': `Nemli ve sıcak ortamı sever
Kışın dinlenmeye geçip birkaç yaprağını dökebilir, baharda yenilenir
Biraz ilgi ister, karşılığını fazlasıyla verir`,
  '1lmjr70': 'Güneydoğu Asya’nın tropik ormanlarından gelir. Adını fil kulağını andıran dev yapraklarından alır. Nemli havada yaprak uçlarından su damlatabilir; bu doğal bir durumdur.',
  '1k419f0': 'Parlak ama dolaylı ışık ister. Doğrudan öğle güneşi yapraklarını yakabilir. Soğuk hava akımından uzak tutun.',
  'o0oux8': 'Uzun iki gövdesi ve ince yapraklarıyla salonunuza zarif bir yükseklik kazandırır.',
  '1qaaeh4': `Saksısında iki gövde bulunur
Bakımı kolay, yeni başlayanlara uygundur
Yukarı doğru büyür, yerde az yer kaplar`,
  '10wti76': `Saksısında iki gövde bulunur
Bakımı kolay, ofisler için idealdir
Yavaş büyür, formunu uzun süre korur`,
  '1w2k1xs': 'Raftan aşağı süzülen kalp yapraklarıyla evinizi hızla yeşillendirir.',
  'giih8t': `Bakımı çok kolay, ilk bitkisini alanlar için idealdir
Raftan sarkar ya da destekle yukarı tırmanır
Hızlı büyür; kesilen dalları suda köklenir`,
  '396hxf': 'Dolaylı ışık alan her yere uyum sağlar. Az ışıkta da yaşar ama yapraklarındaki sarı desenler azalabilir. Doğrudan güneşten koruyun.',
  'sbwn9i': 'Yukarı uzanan dev yapraklarıyla salonunuzun yeni yıldızı olur.',
  '1oy3zty': 'Keman biçimli iri yaprakları ve tek gövdesiyle odanıza şık bir dokunuş katar.',
  'e3w74y': `Saksısında tek gövde bulunur
Yerini sever, sık sık taşınmaktan hoşlanmaz
Yapraklarını ara sıra nemli bezle silmek parlak tutar`,
  '17disc3': 'Bol ve dolaylı ışık ister; pencereye yakın bir yer seçin. Yumuşak sabah güneşi iyi gelir, sert öğle güneşi yapraklarını yakabilir. Loş yerlerde ve soğuk hava akımında yaprak dökebilir.',
  '1r7brvz': 'İki gövdesi ve keman biçimli dev yapraklarıyla salonunuzun en gösterişli parçası olur.',
  'khhhkj': `Saksısında iki gövde bulunur
Yerini sever, sık sık taşınmaktan hoşlanmaz
Yapraklarını ara sıra nemli bezle silmek parlak tutar`,
  'nbuoeh': `Kedi ve köpekler için zehirli değildir
Bakımı kolay, yeni başlayanlara uygundur
Yeni ev ve yeni iş için anlamlı bir hediyedir
Şans ağacı olarak da anılır`,
  '4ve022': 'Parlak dolaylı ışığı sever, orta ışığa da uyum sağlar. Doğrudan öğle güneşi yapraklarını yakabilir. Dengeli büyümesi için saksıyı ara sıra çevirin.',
}

export const polish = (text) => (text ? revised[hash(clean(text))] ?? clean(text) : text)
