import { FREE_SHIPPING, SHIPPING_FEE, tl } from '../cart.jsx'
import { SAME_DAY_CUTOFF, SALES_OPEN } from './products.js'

// Sıkça sorulan sorular. Ana sayfada homeFaqs, /sss sayfasında faqGroups gösterilir.
// Cevaplarda [bağlantı metni](/adres) yazımı tıklanabilir bağlantıya dönüşür.
// Emin olmadığımız konularda söz vermeyin (ödeme yöntemleri, kargo firması, iade süreleri gibi).
const main = {
  unique: { q: 'Saye Plant’i özel yapan nedir?', a: 'Bitkilerimiz kendi kendini sulayan saksılarda gelir. Bitki, haznedeki suyu ihtiyacı kadar çeker; siz de ne zaman, ne kadar sulayacağınızı düşünmezsiniz. Her bitkiyi formuna ve yaprak sağlığına bakarak seçiyor, saksı rengi ve ahşap standla odanıza yakışır hâle getiriyoruz.' },
  sizes: { q: 'Hangi boyutlarda bitki sipariş edebilirim?', a: 'Bitkilerimiz orta ve büyük olmak üzere iki saksı boyunda gelir. [Bitkiler](/bitkiler) sayfasının üstündeki boyut düğmeleriyle listeyi daraltabilirsiniz. Bazı bitkilerde aynı saksıda tek, iki ya da üç gövdeli seçenekler de bulunur.' },
  where: { q: 'Nerelere teslimat yapıyorsunuz?', a: 'Siparişleri kargoyla gönderiyoruz; çoğu şehre 1–3 iş gününde ulaşır. Bulunduğunuz yerden emin değilseniz sipariş vermeden önce [WhatsApp’tan bize yazın](wa).' },
  safe: { q: 'Bitkimin sağlam ulaşacağından nasıl emin olabilirim?', a: 'Bitkiniz darbeye dayanıklı özel kutusunda yola çıkar. Yine de hasarlı gelirse fotoğrafını gönderin, ücretsiz yenisini yollayalım.' },
}

export const homeFaqs = Object.values(main)

export const faqGroups = [
  {
    id: 'saye-plant',
    title: 'Saye Plant ve saksılarımız',
    items: [
      main.unique,
      { q: 'Kendi kendini sulayan saksı nasıl çalışır?', a: 'Saksının altında gizli bir su haznesi vardır. Hazneyi doldurursunuz; fitil sistemi suyu toprağın alt katmanına, doğrudan köklere taşır. Bitki ne fazla ne eksik, ihtiyacı kadar su alır.' },
      main.sizes,
      { q: 'Saksı rengini seçebilir miyim?', a: 'Evet. Kum, kil, gece, adaçayı ve bazalt gri renkleri arasından seçim yapabilirsiniz. Siparişiniz kargoya verilmeden önce bize yazarsanız rengi ücretsiz değiştiririz.' },
      { q: 'Saksı standı alabilir miyim?', a: SALES_OPEN ? 'Evet. Ürün sayfasında ceviz, meşe ya da siyah renkli ahşap standı seçip bitkinizle birlikte sepete ekleyebilirsiniz.' : 'Evet. Ürün sayfasında ceviz, meşe ya da siyah renkli ahşap standı seçip bitkinizle birlikte 3B olarak görebilirsiniz.' },
      { q: 'Bitkimin yanına başka ne ekleyebilirim?', a: SALES_OPEN ? 'Ürün sayfasındaki “Yanına ekle” bölümünden bitki besini ve Yaprak Bakım Seti seçebilirsiniz. Toprak ve 5 litrelik taş paketleri [Toprak ve Bakım](/toprak-ve-bakim) sayfasındadır.' : 'Bitki besini, Yaprak Bakım Seti, toprak ve 5 litrelik taş paketleri [Toprak ve Bakım](/toprak-ve-bakim) sayfasındadır.' },
      { q: 'Toprak, taş ya da besini bitki almadan alabilir miyim?', a: 'Evet. [Toprak ve Bakım](/toprak-ve-bakim) sayfasındaki ürünlerin hepsini tek başına alabilirsiniz. Saye Plant özel toprağı 5, 10 ve 20 litrelik; pomza, beyaz ve antrasit dolomit 5 litrelik paketlerdedir.' },
      { q: 'Mutfak Bahçesi nedir?', a: 'Fesleğen, nane, maydanoz, biber, çilek gibi bitkileri bir arada büyüttüğünüz, ortak hazneli saksı setidir. 2, 3 ya da 4 saksılı seti ve her saksının bitkisini [Mutfak Bahçesi](/mutfak-bahcesi) sayfasında siz seçersiniz. Bol güneş alan bir yer ister.' },
      { q: 'Şans bambusu nasıl gelir?', a: 'Dalları 80–100 cm boyunda gelir; toprakta değil suda yaşar. Cam vazo ve beyaz ya da antrasit taş isteğe bağlıdır; yalnızca bambuyu da alabilirsiniz. Dal adedini ve anlamını [Şans Bambusu](/sans-bambusu) sayfasında seçebilirsiniz.' },
      { q: 'Saksının üstüne dekoratif taş koyabilir miyim?', a: 'Evet. Ürün sayfasındaki “Saksı üstü taş” bölümünden pomza taşı, beyaz dolomit ya da antrasit dolomit seçebilirsiniz; taşı toprağın üstüne serili olarak göndeririz. Taş toprağı örter, şık durur ve nemin daha uzun süre korunmasına yardım eder.' },
      { q: 'Bitkim fotoğraftakinin aynısı mı olacak?', a: 'Bitkiler canlı olduğu için her birinin yaprak sayısı, biçimi ve tonu biraz farklıdır. Sizinki fotoğraftakine benzer, aynı boy aralığında ve sağlıklı olur ama kendine özgüdür.' },
      { q: 'Yalnızca saksı satın alabilir miyim?', a: 'Hayır. Saksının sulama sistemi, içindeki özel toprak karışımıyla birlikte çalışır. Bu yüzden saksılarımızı bitkisiyle birlikte satıyoruz.' },
    ],
  },
  {
    id: 'bakim',
    title: 'Sulama ve bakım',
    items: [
      { q: 'Bitkim geldi, şimdi ne yapmalıyım?', a: 'Kutusundan nazikçe çıkarın ve bakım kartına göz atın. Önerilen ışığı alan bir yere koyun, hazneyi oda sıcaklığındaki suyla doldurun ve en az iki hafta yerini değiştirmeyin. Yeni evine alışırken birkaç yaprağını dökmesi ya da biraz yorgun görünmesi olağandır.' },
      { q: 'Su haznesini ne sıklıkla doldurmalıyım?', a: 'Çoğu bitkide hazneyi ayda bir kontrol etmek yeterlidir; daha çok su içen birkaç bitkide iki haftada bir. Her bitkinin süresi [Bakım Kütüphanesi](/bakim)’nde yazar; oradaki “Takvimime ekle” düğmesiyle hatırlatmaları telefonunuza kurabilirsiniz.' },
      { q: 'Hazneyi doldururken nelere dikkat etmeliyim?', a: 'Hazneyi yalnızca boşaldığında ve toprak kuruduğunda doldurun. Toprağın kuru olup olmadığını anlamak için parmağınızı ya da tahta bir çubuğu toprağa batırın (üstünde dekoratif taş varsa önce kenara çekin). Çoğu bitkide üstteki 3–5 santim kuruysa sulama vaktidir; Barış Çiçeği gibi nemi sevenlerde 2–3 santim yeter, Paşa Kılıcı ve Zamia gibi kuraklığa dayanıklılarda toprağın tamamen kurumasını bekleyin. Her bitkinin ölçüsü [Bakım Kütüphanesi](/bakim)’nde yazar. Hazneyi sürekli dolu tutmayın: kökler sağlıklı kalmak için arada kurumalıdır.' },
      { q: 'Bitki besinini ne zaman ve nasıl vermeliyim?', a: 'Saksınızın toprağında 12 ay etkili, yavaş salınımlı besin vardır; bu yüzden ilk 3 ay ek besin gerekmez. Sonrasında mart ile eylül arasında iki ayda bir sıvı besin verebilirsiniz: ilk yıl etiketteki dozun dörtte biri, sonra yarısı. Besini önce bir şişede suyla karıştırın, sonra hazneye dökün; hazneye doğrudan konsantre besin dökmeyin. Sonbahar ve kışta ara verin.' },
      { q: 'Tatile gidersem bitkim ne olur?', a: 'Hazneyi yola çıkmadan önce doldurun; dolu hazne çoğu bitkiye iki ila dört hafta yeter. Daha uzun bir yolculuksa bitkinizi güneş vurmayan, biraz daha serin ama aydınlık bir köşeye almak suyu daha yavaş tüketmesini sağlar.' },
      { q: 'Bitkim hakkında nereden bilgi alabilirim?', a: 'Her bitkinin sulama, ışık, büyüme ve sorun giderme rehberi [Bakım Kütüphanesi](/bakim)’nde. Bitkinizle birlikte bir bakım kartı da gelir.' },
      { q: 'Bitkimi evde nereye koymalıyım?', a: 'Her bitkinin ışık isteği farklıdır. [Bakım Kütüphanesi](/bakim)’ndeki oda çiziminde bitkinizin güneşli pencere önü, aydınlık oda, loş köşe ve lamba ışığından hangisinde en iyi durduğunu, hangisine uyum sağladığını görebilirsiniz.' },
      { q: 'Bitkim sağlıksız görünüyor, ne yapmalıyım?', a: 'Önce bitkinizin ne zaman geldiğine bakın: ilk günlerde birkaç sarı yaprak ya da sarkma olağandır, alışması için zaman tanıyın. İki haftadan uzun sürdüyse aldığı ışığı ve haznedeki suyu kontrol edin; en yaygın nedenler bunlardır. [Bitki Doktoru](/bitki-doktoru) beş kısa soruyla nedeni bulmanıza yardım eder. Düzelmezse [WhatsApp’tan bir fotoğraf gönderin](wa), birlikte bakalım.' },
      { q: 'Saksısını ne zaman değiştirmeliyim?', a: 'Hızlı büyüyen bitkiler 1–2 yılda bir, yavaş büyüyenler 2–3 yılda bir daha geniş yer ister. Kökler saksıyı doldurduysa ya da büyüme durduysa vakti gelmiş olabilir. En uygun dönem mart–mayıs arasıdır.' },
      { q: 'Bitkimi dışarıda tutabilir miyim?', a: 'Bitkilerimiz ve sulama sistemi iç mekân içindir. Sert güneş, rüzgâr ve soğuk yapraklara zarar verebilir; yağmur da hazneyi taşırabilir.' },
      { q: 'Hangi bitkiler kedi ve köpekler için güvenli?', a: 'Ürünlerde “Evcil Hayvan Dostu” etiketi olanlar ASPCA listesine göre toksik değildir. Hepsini [tek sayfada](/bitkiler?kategori=evcil-dostu) görebilirsiniz.' },
      { q: 'Bitkiler alerji yapar mı?', a: 'Bazı kişiler polene, bitki özsuyuna ya da toprağa duyarlı olabilir. Bilinen bir alerjiniz varsa satın almadan önce doktorunuza danışın.' },
    ],
  },
  {
    id: 'siparis',
    title: 'Sipariş ve ödeme',
    items: [
      { q: 'Nasıl sipariş verebilirim?', a: SALES_OPEN ? 'Online siparişlerimiz çok yakında açılıyor. Beğendiğiniz bitkileri şimdiden sepetinize ekleyebilirsiniz, sepetiniz tarayıcınızda saklanır. O zamana kadar sorularınız için [WhatsApp’tan bize yazabilirsiniz](wa).' : 'Çok yakında satıştayız. Şimdilik bitkileri gezebilir, beğendiklerinizi [Favorilerim](/favoriler) sayfasında saklayabilirsiniz. Bir bitkideki “Gelince haber ver” düğmesine dokunursanız WhatsApp hazır bir mesajla açılır; satışa çıkınca size yazarız.' },
      { q: 'Hangi ödeme yöntemlerini kabul ediyorsunuz?', a: 'Ödeme seçeneklerimizi online siparişler açıldığında bu sayfada paylaşacağız.' },
      { q: 'Kargo ücreti ne kadar?', a: SALES_OPEN ? `${tl(FREE_SHIPPING)} ve üzeri bitki siparişlerinde kargo ücretsizdir; altındaki siparişlerde ${tl(SHIPPING_FEE)} kargo ücreti eklenir. Hediye kartları e-postayla gönderildiği için kargo ücreti yoktur.` : 'Kargo ücretini satışa açıldığımızda, fiyatlarla birlikte bu sayfada paylaşacağız.' },
      { q: 'Ofisim ya da işletmem için birden çok bitki alabilir miyim?', a: 'Elbette. Mekânınızın ışığına ve ölçülerine göre birlikte seçim yapmak için [WhatsApp’tan bize yazın](wa).' },
    ],
  },
  {
    id: 'teslimat',
    title: 'Teslimat ve garanti',
    items: [
      main.where,
      { q: 'Siparişim ne zaman gelir?', a: `Hafta içi saat ${SAME_DAY_CUTOFF}’e kadar verilen siparişler aynı gün kargoya çıkar, çoğu şehre 1–3 iş gününde ulaşır. Bursa içindeki siparişleri aynı gün kendi ekibimizle teslim ediyoruz.` },
      { q: 'Bursa’da aynı gün teslimat var mı?', a: `Evet. Bursa içinde hafta içi saat ${SAME_DAY_CUTOFF}’e kadar verilen siparişleri aynı gün, kendi ekibimizle kapınıza getiriyoruz.${SALES_OPEN ? ' Sepette teslimat seçeneği olarak “Bursa içi aynı gün”ü seçmeniz yeterli; ücreti kargoyla aynıdır.' : ''}` },
      { q: 'Bitkim büyüdü, saksısını değiştirebilir miyim?', a: 'Evet. [Saksı Değişim Paketi](/saksi-degisimi) ile bir boy büyük Saye saksısını, taze toprağı, pomza taşını (altta drenaj, üstte örtü için) ve besini birlikte gönderiyoruz. İsterseniz boşalan saksınız için yeni bir bitki de ekleyebilirsiniz.' },
      main.safe,
      { q: 'Soğuk havada bitkim yolda üşür mü?', a: 'Ekim–nisan arasında yoldaki hava tahminine bakarız. Don bekleniyorsa daha uygun bir gönderim günü öneririz. Yolda hava 5 °C’nin altına inecek görünüyorsa kutuya ısıtıcı ped koyarız.' },
      { q: 'İlk gün fotoğrafı zorunlu mu?', a: '30 günlük Saye garantisi için evet. Bitkiniz geldikten sonraki 48 saat içinde, tamamı görünecek şekilde bir fotoğrafını [İlk gün fotoğrafı](/ilk-gun) sayfasından gönderin. Üye olmanız gerekmez; sipariş numaranız ve adınız yeter. Böylece bitkinizin size nasıl ulaştığını birlikte biliriz. Fotoğrafı [Bitkilerim](/bitkilerim) sayfasında da saklayabilirsiniz. Fotoğraf göndermeseniz de kanundan doğan haklarınız saklıdır.' },
      { q: 'Teslimatta evde olmam gerekir mi?', a: 'Bitkiniz canlı olduğu için kutuda ne kadar az beklerse o kadar iyidir; teslimat günü evde olmanızı ya da teslim alacak birini ayarlamanızı öneririz.' },
      { q: 'Bitki garantiniz var mı?', a: 'Evet, 30 gün. Garantinin geçerli olması için bitkiniz geldikten sonraki 48 saat içinde [ilk gün fotoğrafını](/ilk-gun) bize göndermeniz gerekir. Bitkiniz hasarlı geldiyse ya da 30 gün içinde solarsa ücretsiz yenisini yollarız. Bitkiler canlıdır; küçük lekeler ya da yeni evine alışırken birkaç yaprak dökmesi bu kapsama girmez.' },
      { q: 'Bitkim hasarlı geldi, ne yapmalıyım?', a: 'Kutuyu atmadan bitkinin ve kutunun fotoğrafını çekip [WhatsApp’tan bize gönderin](wa). İnceleyip size hemen dönüş yapalım.' },
    ],
  },
  {
    id: 'hediye',
    title: 'Hediye',
    items: [
      { q: 'Hediye olarak sipariş verebilir miyim?', a: 'Evet. Siparişinize kısa bir mesaj ekleyebilirsiniz; notunuzu fiyat bilgisi içermeyen özel bir kartla bitkiyle birlikte gönderiyoruz. Tüm bitkilerimizi [Hediyelik](/bitkiler?kategori=hediye) bölümünde bulabilirsiniz.' },
      { q: 'Hediye kartınız var mı?', a: 'Evet, dijital [hediye kartımız](/hediye-karti) var. Tutarı ve tasarımı seçip mesajınızı yazarsınız; kart, koduyla birlikte alıcının e-postasına gönderilir. Online siparişlerimiz açıldığında satın alabilirsiniz.' },
      { q: 'Hediye kartı ile hediye notu arasındaki fark nedir?', a: 'Hediye kartının parasal değeri vardır; alıcı bitkisini kendisi seçer. Hediye notu ise seçtiğiniz bitkinin yanına eklediğimiz ücretsiz mesajdır.' },
    ],
  },
]
