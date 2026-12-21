// Blog yazıları. Yeni yazı en üste eklenir.
// Gövde blokları: { h: 'Ara başlık' } · { p: 'Paragraf, [bağlantı](/adres) olabilir' } · { ul: [...] } · { ol: [...] }
// { tip: 'Kutu içinde ipucu', title? } · { art: 'fill' | 'drink', caption } · { qa: [[soru, cevap], ...] } · { shop: 'Başlık', cat?: 'kategori' }
// { h3: 'Küçük başlık' } · { product: 'urun-slug', facts: [['Işık', '...'], ...] }
// cover: görsel anahtarı (data/products.js içindeki img).

export const posts = [
  {
    slug: 'az-isikli-evler-icin-bitkiler',
    title: 'Az ışıklı evler için 5 bitki',
    description: 'Kuzey cepheli daire, pencereden uzak köşe ya da ofis: az ışıkta da yeşil kalan 5 salon bitkisini, nereye koyacağınızı ve nasıl bakacağınızı anlatıyoruz.',
    tag: 'Bitki seçimi',
    date: '2026-12-11',
    minutes: 6,
    cover: 'shade',
    body: [
      { p: 'Her evin bir güneşli pencere önü yoktur. Kuzeye bakan bir salon, pencereden uzak bir köşe, gün boyu lambayla aydınlanan bir ofis… Bu yerler bitki için uygun değil diye düşünülür ama doğru bitkiyi seçerseniz az ışıkta da yıllarca yeşil kalan bir köşeniz olur.' },
      { p: 'Bu yazıda az ışığa en iyi uyum sağlayan 5 bitkiyi, nereye koyacağınızı ve az ışıkta nelere dikkat edeceğinizi anlatıyoruz.' },

      { h: 'Az ışık ne demek?' },
      { p: 'Az ışık karanlık demek değildir. Gün boyu doğrudan güneş almayan ama gün ışığının ulaştığı yerleri anlatır: kuzey cepheli odalar, pencereden birkaç metre içerideki köşeler, perdeyle yumuşayan ışık.' },
      { tip: 'Gündüz lamba yakmadan bir kitabın yazısını rahatça okuyabiliyorsanız, orası bu yazıdaki bitkilerin çoğu için yeterince aydınlıktır.', title: 'Kolay bir ölçü' },
      { p: 'Hiç gün ışığı almayan yerler (penceresiz banyo, iç koridor) ise başka bir konudur. Orada bitkiler ancak her gün 14–16 saat açık kalan bir lambayla idare edebilir.' },

      { h: 'Az ışığa dayanan 5 bitki' },
      { h3: '1. Zamia (ZZ bitkisi)' },
      { p: 'Parlak, koyu yeşil yaprakları ve neredeyse hiç şikâyet etmemesiyle "unutkanların bitkisi" diye bilinir. Kuzey cepheli odalarda ve pencereden uzak ofis köşelerinde yaşayabilir. Yeni sürgün görmek istiyorsanız dolaylı ışık alan aydınlık bir yere koyun.' },
      { product: 'zamia-orta', facts: [['Işık', 'Loş köşeden aydınlık odaya'], ['Su haznesi', 'Ayda bir kontrol']] },

      { h3: '2. Paşa Kılıcı (Sansevieria)' },
      { p: 'Dik, kılıç gibi yapraklarıyla her köşeye modern bir hava katar. Loş bir koridorda da yaşar, aydınlık bir odada ise belirgin biçimde daha hızlı büyür. Kuru ev havasına dayanıklıdır; yatak odası için de çok uygundur.' },
      { product: 'pasa-kilici-orta', facts: [['Işık', 'Loş koridordan aydınlık odaya'], ['Su haznesi', 'Ayda bir kontrol']] },

      { h3: '3. Dracaena Compacta' },
      { p: 'Koyu yeşil, parlak yaprakları gövdeye sık sık dizilir; yavaş büyüdüğü için yıllarca derli toplu kalır. Kuzey cepheli odalara ve ofis aydınlığına uyum sağlar. Her gün 14–16 saat açık kalan beyaz ışıkta da uzun süre idare eder.' },
      { product: 'dracaena-compacta-2-li-orta', facts: [['Işık', 'Orta ve az ışık, ofis lambası'], ['Su haznesi', 'Ayda bir kontrol']] },

      { h3: '4. Potos Sarmaşığı' },
      { p: 'Raftan sarkıtabileceğiniz ya da duvarda yönlendirebileceğiniz, hızlı büyüyen bir sarmaşıktır. Kuzey penceresinden aydınlık salona kadar her yere uyar. Yapraklarındaki sarı desenlerin belirgin kalmasını istiyorsanız biraz daha aydınlık bir yer seçin.' },
      { product: 'potos-sarmasigi-orta', facts: [['Işık', 'Az ışıktan aydınlık odaya'], ['Su haznesi', 'Ayda bir kontrol']] },

      { h3: '5. Barış Çiçeği (Spatifilyum)' },
      { p: 'Bu listede çiçek açan tek bitki. Loş bir odada yemyeşil kalır; beyaz çiçeklerini görmek istiyorsanız kuzey ya da doğu penceresinin yakınına koyun. Susadığında yapraklarını indirerek haber verir, suyu alınca birkaç saatte doğrulur.' },
      { product: 'baris-cicegi-orta', facts: [['Işık', 'Az ışık; çiçek için pencere yakını'], ['Su haznesi', 'İki haftada bir kontrol']] },

      { h: 'Az ışıkta bakımın 4 kuralı' },
      { ul: [
        '**Daha az su içer.** Az ışıkta bitki yavaş büyür, suyu da yavaş kullanır. Hazne normalden daha geç boşalır; fazladan su vermeyin.',
        '**Tozunu alın.** Tozlu yaprak, zaten az olan ışığı daha da az alır. Yaprakları ayda bir nemli, yumuşak bir bezle silin.',
        '**Ayda bir çeyrek tur çevirin.** Bitki ışığa doğru eğilir; saksıyı çevirirseniz her yanı dengeli büyür.',
        '**Birden güneşe almayın.** Loş bir yerden güneşli pencereye geçen yapraklar yanabilir. Yerini değiştirecekseniz bunu bir iki haftaya yayın.',
      ] },
      { tip: 'Saplar uzayıp cılızlaşıyorsa, yeni yapraklar giderek küçülüyorsa ya da bitki belirgin biçimde pencereye eğiliyorsa ışık yetmiyordur. Bitkiyi pencereye bir iki metre yaklaştırmak çoğu zaman yeter.', title: 'Işık yetmiyor mu?' },

      { h: 'Hangisini seçmeli?' },
      { ul: [
        '**En az ilgiyle yaşasın diyorsanız:** Zamia ya da Paşa Kılıcı.',
        '**Ofis ya da lambayla aydınlanan bir yer için:** Dracaena Compacta.',
        '**Raf, kitaplık ya da yüksek bir dolap üstü için:** Potos Sarmaşığı.',
        '**Biraz çiçek de olsun diyorsanız:** Barış Çiçeği.',
      ] },
      { p: 'Hepsi kendi kendini sulayan saksısıyla gelir; az ışıkta suyu daha yavaş kullandıkları için çoğunun haznesine ayda bir bakmanız yeterlidir; Barış Çiçeği daha çok su içer, ona iki haftada bir bakın. Saksının nasıl çalıştığını [bu yazıda](/blog/kendi-kendini-sulayan-saksi-nasil-calisir) anlattık.' },

      { h: 'Sık sorulanlar' },
      { qa: [
        ['Penceresiz bir banyoda yaşarlar mı?', 'Hiç gün ışığı almayan bir yerde uzun vadede zorlanırlar. Her gün 14–16 saat açık kalan bir lamba varsa en iyi Zamia ve Dracaena Compacta idare eder. Yine de bitkiyi ara ara aydınlık bir odaya almanız iyi olur.'],
        ['Kuzey cepheli bir evim var, hangisini almalıyım?', 'Bu yazıdaki beş bitkinin hepsi kuzey cepheli odalarda yaşar. Pencereye ne kadar yakın koyarsanız o kadar hızlı ve dolgun büyürler.'],
        ['Az ışıkta bitki besini vermeli miyim?', 'Az ışıkta yavaş büyüdükleri için besin ihtiyaçları da azdır. Saksılarımızın toprağındaki 12 aylık besin çoğu zaman yeter; isterseniz ilk 3 aydan sonra, mart ile eylül arasında iki ayda bir sıvı besin verebilirsiniz (ilk yıl etiketteki dozun dörtte biri, sonra yarısı).'],
        ['Hangi bitkinin bende iyi duracağından emin değilim.', 'Odanızın bir fotoğrafını [WhatsApp’tan gönderin](wa), ışığına bakıp birlikte seçelim.'],
      ] },

      { shop: 'Az ışığa uygun bitkilerimiz', cat: 'az-isik' },
    ],
  },
  {
    slug: 'kendi-kendini-sulayan-saksi-nasil-calisir',
    title: 'Kendi kendini sulayan saksı nasıl çalışır?',
    description: 'Su haznesi, pamuk fitil ve iç saksı: Saye saksısının bitkinizi nasıl kendi kendine suladığını adım adım anlatıyoruz. Ne sıklıkla doldurmalı, nelere dikkat etmeli?',
    tag: 'Saksı rehberi',
    date: '2026-12-11',
    minutes: 5,
    cover: 'home-hero',
    body: [
      { p: 'Salon bitkilerinin en çok neden öldüğünü sorsanız cevap çoğu zaman aynıdır: sulama. Ya fazla su verilir ve kökler çürür, ya da yoğun bir haftada unutulur ve bitki kurur. Kendi kendini sulayan saksı bu iki ucu ortadan kaldırmak için tasarlanır: suyu siz verirsiniz, ne zaman ve ne kadar içeceğine bitki karar verir.' },
      { p: 'Bu yazıda Saye saksısının içinde neler olduğunu, suyun köklere nasıl ulaştığını ve hazneyi nasıl dolduracağınızı anlatıyoruz.' },

      { h: 'Saksının içinde neler var?' },
      { art: 'drink', caption: 'Saye saksısının kesiti: su, dolum ağzından iki saksı arasındaki hazneye iner; pamuk fitil onu toprağa taşır.' },
      { p: 'Dışarıdan sade bir saksı gibi görünür ama içi birlikte çalışan dört parçadan oluşur:' },
      { ul: [
        '**Dış saksı ve su haznesi.** Saksı iç içe geçmiş iki parçadan oluşur. Dış saksıyla iç saksının arasında kalan boşluk, suyun beklediği haznedir.',
        '**İç saksı.** Bitkinin ve toprağın durduğu krem renkli bölümdür. Tabanı haznedeki suyun üstünde kalır; böylece kökler suyun içinde beklemez.',
        '**Pamuk fitil.** İç saksının tabanındaki delikten geçen kalın bir iptir. Bir ucu toprağın içinde, öbür ucu haznedeki suyun içindedir.',
        '**Dolum ağzı.** Saksının kenarındaki hilal biçimli kapaklı açıklıktır. Suyu buradan dökersiniz; su toprağa değil, iki saksı arasındaki hazneye iner.',
      ] },

      { h: 'Su köklere nasıl ulaşır?' },
      { p: 'Bir peçetenin ucunu suya değdirdiğinizde suyun peçeteye kendiliğinden tırmandığını görürsünüz. Buna kılcal hareket denir. Pamuk fitil de aynısını yapar: haznedeki suyu yukarı, iç saksıdaki toprağa taşır.' },
      { p: 'İşin güzel yanı, bu hareketin kendi kendini ayarlamasıdır. Toprak kurudukça yukarı daha çok su çekilir, toprak nemliyken çekilen su azalır. Böylece hazne doluyken toprak hafif nemli kalır, kökler suyun içinde beklemez. Paşa Kılıcı, Zamia ve Yucca gibi kuru toprağı seven bitkilerde hazne boşaldıktan sonra toprağın da kurumasını bekleyin, sonra doldurun. Saksılarımızdaki özel toprak karışımı da bu yüzden önemlidir: suyu iyi taşır, köklerin hava almasına da izin verir.' },
      { tip: 'Suyu toprağın üstünden dökmenize gerek yok. Hazneye verdiğiniz su, bitkinin ihtiyacı kadarıyla köklere ulaşır.', title: 'Kısacası' },

      { h: 'Hazneyi nasıl doldurursunuz?' },
      { art: 'fill', caption: 'Suyu saksının kenarındaki hilal biçimli dolum ağzından dökün.' },
      { ol: [
        'Saksının kenarındaki hilal biçimli kapağı, yani dolum ağzını bulun ve kaldırın.',
        'Oda sıcaklığındaki suyu dolum ağzından yavaşça dökün. Musluk suyunuz çok kireçliyse yağmur suyu ya da arıtılmış su daha iyidir.',
        'Hazneyi taşırmayın: ilk dolumda saksınızın ne kadar su aldığını görün, sonraki dolumlarda o kadar su verin. Bitince kapağı yerine takın.',
      ] },

      { h: 'Ne sıklıkla doldurmalısınız?' },
      { p: 'Çoğu bitkide hazneyi ayda bir kontrol etmek yeterlidir. Daha çok su içen birkaç bitkide bu süre iki haftaya iner. Yazın, sıcak ve aydınlık odalarda bitkiler daha hızlı içer; kışın daha yavaş.' },
      { p: 'Her bitkinin süresi [Bakım Kütüphanesi](/bakim)’nde yazar. Rehberdeki “Takvimime ekle” düğmesi hatırlatmaları telefonunuzun takvimine kurar.' },
      { tip: 'Hazne boşaldığında hemen doldurmak zorunda değilsiniz. Birkaç gün boş kalması, köklerin hava almasına iyi gelir.', title: 'Bilmeniz iyi olur' },

      { h: 'Klasik sulamaya göre farkı' },
      { ul: [
        '**Fazla sulama riski azalır.** Kökler suyun içinde beklemez. Hazneyi sürekli dolu tutmadığınız sürece çürüme çok seyrek görülür.',
        '**Unutsanız da kolay kolay kurumaz.** Hazne birkaç haftalık suyu saklar.',
        '**Nem hep dengededir.** Toprak bir sırılsıklam bir kupkuru olmaz; bitki daha düzenli büyür.',
        '**Tabak ve akıntı yoktur.** Su saksının içinde kalır; mobilyanız ve zemininiz zarar görmez.',
        '**Tatile rahat gidersiniz.** Hazneyi doldurup gitmeniz çoğu zaman yeterlidir.',
      ] },

      { h: 'Sık sorulanlar' },
      { qa: [
        ['Bitkim yeni geldi, ilk ne yapmalıyım?', 'Önerilen ışığı alan bir yere koyun, hazneyi oda sıcaklığındaki suyla doldurun ve en az iki hafta yerini değiştirmeyin. Yeni evine alışırken birkaç yaprağını dökmesi olağandır.'],
        ['Bitki besini nasıl veririm?', 'Saksılarımızın toprağında 12 ay boyunca yavaş yavaş çözünen besin vardır. İlk 3 ay ek besin gerekmez. Sonrasında mart ile eylül arasında iki ayda bir sıvı besini bir şişede suyla karıştırıp hazneye dökebilirsiniz; ilk yıl etiketteki dozun dörtte birini, sonra yarısını kullanın.'],
        ['Tatile giderken ne yapmalıyım?', 'Gitmeden hazneyi doldurmanız çoğu zaman yeterlidir. Çok uzun kalacaksanız bitkinizin süresine [Bakım Kütüphanesi](/bakim)’nden bakın ya da [bize yazın](wa).'],
        ['Bitkim büyüdü, saksısı küçük geldi.', '[Saksı Değişim Paketi](/saksi-degisimi) ile bir boy büyük Saye saksısını, taze toprağı ve besini birlikte gönderiyoruz.'],
      ] },

      { shop: 'Kendi kendini sulayan saksısıyla gelen bitkiler' },
    ],
  },
]

export const postBySlug = (slug) => posts.find((p) => p.slug === slug)
export const postDate = (d) => new Date(`${d}T00:00`).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' })
