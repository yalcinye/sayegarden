// Sıkça sorulan sorular. Ana sayfada homeFaqs, /sss sayfasında faqGroups gösterilir.
const main = {
  unique: { q: 'Saye Plant’i özel yapan nedir?', a: 'Bitkilerimiz kendi kendini sulayan saksılarda gelir. Bitki, haznedeki suyu ihtiyacı kadar çeker; siz de ne zaman, ne kadar sulayacağınızı düşünmezsiniz.' },
  sizes: { q: 'Hangi boyutlarda bitki sipariş edebilirim?', a: 'Bitkilerimiz orta ve büyük olmak üzere iki saksı boyunda gelir. Bitkiler sayfasının üstündeki boyut düğmeleriyle listeyi daraltabilirsiniz.' },
  where: { q: 'Nerelere teslimat yapıyorsunuz?', a: 'Siparişleri kargoyla gönderiyoruz; çoğu şehre 1–3 iş gününde ulaşır. Bulunduğunuz yerden emin değilseniz sipariş vermeden önce WhatsApp’tan bize yazın.' },
  safe: { q: 'Bitkimin sağlam ulaşacağından nasıl emin olabilirim?', a: 'Bitkiniz darbeye dayanıklı özel kutusunda yola çıkar. Yine de hasarlı gelirse fotoğrafını gönderin, ücretsiz yenisini yollayalım.' },
}

export const homeFaqs = Object.values(main)

export const faqGroups = [
  {
    title: 'Saye Plant Hakkında',
    items: [
      main.unique,
      { q: 'Kendi kendini sulayan saksı nasıl çalışır?', a: 'Saksının alt haznesine su doldurursunuz; fitil sistemi toprağın ihtiyacı kadar suyu yukarı çeker. Göstergeden su seviyesini görebilirsiniz.' },
      main.sizes,
      { q: 'Saksı rengini seçebilir miyim?', a: 'Evet. Kum, kil, gece ve adaçayı renkleri arasından seçim yapabilirsiniz. Siparişiniz kargoya verilmeden önce bize yazarsanız rengi ücretsiz değiştiririz.' },
      { q: 'Bitkim fotoğraftakinin aynısı mı olacak?', a: 'Bitkiler canlı olduğu için her birinin yaprak sayısı, biçimi ve tonu biraz farklıdır. Sizinki fotoğraftakine benzer ama kendine özgü olur.' },
      { q: 'Saksı standı alabilir miyim?', a: 'Evet. Ürün sayfasında ceviz, meşe ya da siyah renkli ahşap standı seçip bitkinizle birlikte sepete ekleyebilirsiniz.' },
      { q: 'Bitkimin yanına başka ne ekleyebilirim?', a: 'Ürün sayfasındaki “Yanına ekle” bölümünden bitki besini ve Yaprak Bakım Seti seçebilirsiniz.' },
      { q: 'Yalnızca saksı satın alabilir miyim?', a: 'Sitemizde saksılar bitkisiyle birlikte satılıyor.' },
    ],
  },
  {
    title: 'Bitki Bakımı',
    items: [
      { q: 'Bitkim geldi, şimdi ne yapmalıyım?', a: 'Kutusundan nazikçe çıkarın, su haznesini doldurun ve ürün sayfasında önerilen ışığı alan bir yere koyun. Yeni yerine alışırken birkaç yaprağının sararması olağandır.' },
      { q: 'Su haznesini ne sıklıkla doldurmalıyım?', a: 'Ayda bir dolum çoğu zaman yeterlidir. Bitkinin türüne, boyutuna ve odanın sıcaklığına göre süre 2–4 hafta arasında değişir; göstergeye bakmanız yeterli.' },
      { q: 'Bitkim hakkında nereden bilgi alabilirim?', a: 'Menüdeki Bakım Kütüphanesi’nde her bitkinin sulama, ışık, büyüme ve sorun giderme rehberi var. Bitkinizle birlikte bir de bakım kartı gelir.' },
      { q: 'Bitkim sağlıksız görünüyor, ne yapmalıyım?', a: 'Önce su seviyesini ve aldığı ışığı kontrol edin; en yaygın nedenler bunlardır. Düzelmezse WhatsApp’tan bir fotoğraf gönderin, birlikte bakalım.' },
      { q: 'Saksısını ne zaman değiştirmeliyim?', a: 'İç mekân bitkileri genellikle 1–2 yılda bir daha geniş yer ister. Kökler saksıyı doldurduysa ya da büyüme durduysa vakti gelmiş olabilir.' },
      { q: 'Bitkimi dışarıda tutabilir miyim?', a: 'Bitkilerimiz iç mekân içindir. Sert güneş, rüzgâr ve soğuk yapraklara zarar verebilir; yağmur da hazneyi taşırabilir.' },
      { q: 'Hangi bitkiler kedi ve köpekler için güvenli?', a: 'Ürünlerde “Evcil Hayvan Dostu” etiketi olanlar ASPCA listesine göre toksik değildir. Yine de bitkiyi kemirmelerine izin vermemenizi öneririz.' },
      { q: 'Bitkiler alerji yapar mı?', a: 'Bazı kişiler polene, bitki özsuyuna ya da toprağa duyarlı olabilir. Bilinen bir alerjiniz varsa satın almadan önce doktorunuza danışın.' },
    ],
  },
  {
    title: 'Teslimat ve Garanti',
    items: [
      main.where,
      { q: 'Siparişim ne zaman gelir?', a: 'Hafta içi saat 14:00’e kadar verilen siparişler aynı gün kargoya çıkar, çoğu şehre 1–3 iş gününde ulaşır.' },
      main.safe,
      { q: 'Bitki garantiniz var mı?', a: 'Evet. Teslimattan sonraki 30 gün içinde bitkiniz solar ya da hasarlı gelirse fotoğrafını gönderin, ücretsiz yenisini yollayalım.' },
    ],
  },
  {
    title: 'Hediye',
    items: [
      { q: 'Hediye olarak sipariş verebilir miyim?', a: 'Evet. Sepet sayfasındaki hediye notu alanına mesajınızı yazın; fiyat bilgisi içermeyen özel bir kartla gönderilir.' },
      { q: 'Hediye kartınız var mı?', a: 'Evet, dijital hediye kartımız var. Tutarı ve tasarımı seçip mesajınızı yazarsınız; kart, koduyla birlikte alıcının e-postasına gönderilir. Online siparişlerimiz açıldığında satın alabilirsiniz.' },
      { q: 'Hediye kartı ile hediye notu arasındaki fark nedir?', a: 'Hediye kartının parasal değeri vardır; alıcı bitkisini kendisi seçer. Hediye notu ise seçtiğiniz bitkinin yanına eklediğimiz ücretsiz mesajdır.' },
    ],
  },
]
