// Blog yazıları. Yeni yazı en üste eklenir.
// Gövde blokları: { h: 'Ara başlık' } · { p: 'Paragraf, [bağlantı](/adres) olabilir' } · { ul: [...] } · { ol: [...] }
// { tip: 'Kutu içinde ipucu', title? } · { art: 'fill' | 'drink', caption } · { qa: [[soru, cevap], ...] } · { shop: 'Başlık' }
// cover: görsel anahtarı (data/products.js içindeki img).

export const posts = [
  {
    slug: 'kendi-kendini-sulayan-saksi-nasil-calisir',
    title: 'Kendi kendini sulayan saksı nasıl çalışır?',
    description: 'Su haznesi, fitil bölmesi ve iç saksı: Saye saksısının bitkinizi nasıl kendi kendine suladığını adım adım anlatıyoruz. Ne sıklıkla doldurmalı, nelere dikkat etmeli?',
    tag: 'Saksı rehberi',
    date: '2026-12-11',
    minutes: 5,
    cover: 'home-hero',
    body: [
      { p: 'Salon bitkilerinin en çok neden öldüğünü sorsanız cevap çoğu zaman aynıdır: sulama. Ya fazla su verilir ve kökler çürür, ya da yoğun bir haftada unutulur ve bitki kurur. Kendi kendini sulayan saksı bu iki ucu ortadan kaldırmak için tasarlanır: suyu siz verirsiniz, ne zaman ve ne kadar içeceğine bitki karar verir.' },
      { p: 'Bu yazıda Saye saksısının içinde neler olduğunu, suyun köklere nasıl ulaştığını ve hazneyi nasıl dolduracağınızı anlatıyoruz.' },

      { h: 'Saksının içinde neler var?' },
      { art: 'drink', caption: 'Saye saksısının kesiti: su dolum kanalından hazneye iner, fitil bölmesinden toprağa yükselir.' },
      { p: 'Dışarıdan sade bir saksı gibi görünür ama içi birlikte çalışan dört parçadan oluşur:' },
      { ul: [
        '**Dış saksı ve su haznesi.** Saksının alt bölümü, suyun beklediği haznedir. Dışarıdan gördüğünüz basamak, tam bu bölümün başladığı yerdir.',
        '**İç saksı.** Bitkinin ve toprağın durduğu bej renkli bölümdür. Hazneden ayrı durur; böylece kökler suyun içinde beklemez.',
        '**Fitil bölmesi.** İç saksının ortasından aşağı, haznedeki suya uzanan bölümdür. İçi toprakla doludur; kenarlarındaki deliklerden su girer.',
        '**Dolum ağzı.** İç saksının kenarındaki çentiktir. Suyu buradan dökersiniz; su toprağa değil, doğrudan hazneye iner.',
      ] },

      { h: 'Su köklere nasıl ulaşır?' },
      { p: 'Bir peçetenin ucunu suya değdirdiğinizde suyun peçeteye kendiliğinden tırmandığını görürsünüz. Buna kılcal hareket denir. Fitil bölmesindeki toprak da aynısını yapar: haznedeki suyu yukarı, iç saksıdaki toprağa taşır.' },
      { p: 'İşin güzel yanı, bu hareketin kendi kendini ayarlamasıdır. Toprak kurudukça yukarı daha çok su çekilir, toprak nemliyken çekilen su azalır. Böylece kökler hep hafif nemli bir toprakta durur; ne bataklıkta kalır ne de susuz kalır. Saksılarımızdaki özel toprak karışımı da bu yüzden önemlidir: suyu iyi taşır, köklerin hava almasına da izin verir.' },
      { tip: 'Suyu toprağın üstünden dökmenize gerek yok. Hazneye verdiğiniz su, bitkinin ihtiyacı kadarıyla köklere ulaşır.', title: 'Kısacası' },

      { h: 'Hazneyi nasıl doldurursunuz?' },
      { art: 'fill', caption: 'Suyu iç saksının kenarındaki çentikten, yani dolum ağzından dökün.' },
      { ol: [
        'İç saksının kenarındaki çentiği, yani dolum ağzını bulun.',
        'Oda sıcaklığındaki suyu dolum ağzından yavaşça dökün. Musluk suyu kireçliyse bir gece bekletilmiş su daha iyidir.',
        'Su dolum ağzında yükselmeye başlayınca durun. Hazne dolmuştur; taşırmamaya dikkat edin.',
      ] },

      { h: 'Ne sıklıkla doldurmalısınız?' },
      { p: 'Çoğu bitkide hazneyi ayda bir kontrol etmek yeterlidir. Daha çok su içen birkaç bitkide bu süre iki haftaya iner. Yazın, sıcak ve aydınlık odalarda bitkiler daha hızlı içer; kışın daha yavaş.' },
      { p: 'Her bitkinin süresi [Bakım Kütüphanesi](/bakim)’nde yazar. Telefonunuza aylık bir hatırlatıcı kurmak işinizi daha da kolaylaştırır.' },
      { tip: 'Hazne boşaldığında hemen doldurmak zorunda değilsiniz. Birkaç gün boş kalması, köklerin hava almasına iyi gelir.', title: 'Bilmeniz iyi olur' },

      { h: 'Klasik sulamaya göre farkı' },
      { ul: [
        '**Fazla sulama olmaz.** Kökler suyun içinde beklemediği için çürüme riski çok azalır.',
        '**Unutsanız da kurumaz.** Hazne birkaç haftalık suyu saklar.',
        '**Nem hep dengededir.** Toprak bir sırılsıklam bir kupkuru olmaz; bitki daha düzenli büyür.',
        '**Tabak ve akıntı yoktur.** Su saksının içinde kalır; mobilyanız ve zemininiz zarar görmez.',
        '**Tatile rahat gidersiniz.** Hazneyi doldurup gitmeniz çoğu zaman yeterlidir.',
      ] },

      { h: 'Sık sorulanlar' },
      { qa: [
        ['Bitkim yeni geldi, ilk ne yapmalıyım?', 'Önerilen ışığı alan bir yere koyun, hazneyi oda sıcaklığındaki suyla doldurun ve en az iki hafta yerini değiştirmeyin. Yeni evine alışırken birkaç yaprağını dökmesi olağandır.'],
        ['Bitki besini nasıl veririm?', 'Saksılarımızın toprağında 12 ay boyunca yavaş yavaş çözünen besin vardır. Mart ile Eylül arasında iki ayda bir sıvı besini suya karıştırıp hazneye verebilirsiniz; ilk seferde paketteki dozun dörtte birini, sonrakilerde yarısını kullanın.'],
        ['Tatile giderken ne yapmalıyım?', 'Gitmeden hazneyi doldurmanız yeterlidir. Çok uzun kalacaksanız bitkinizin süresine [Bakım Kütüphanesi](/bakim)’nden bakın ya da [bize yazın](wa).'],
        ['Bitkim büyüdü, saksısı küçük geldi.', '[Saksı Değişim Paketi](/saksi-degisimi) ile bir boy büyük Saye saksısını, taze toprağı ve besini birlikte gönderiyoruz.'],
      ] },

      { shop: 'Kendi kendini sulayan saksısıyla gelen bitkiler' },
    ],
  },
]

export const postBySlug = (slug) => posts.find((p) => p.slug === slug)
export const postDate = (d) => new Date(`${d}T00:00`).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' })
