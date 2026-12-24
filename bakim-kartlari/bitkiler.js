// Kartlığa özel bilgiler. Bakım metinlerinin kendisi src/data/careGuides.js'ten gelir (site ile aynı kaynak).
// Anahtar: Latince ad (careGuides ile aynı). Yeni bitki: buraya bir kayıt, cizimler.js'e bir kapak çizimi ekleyin.
//   name, slug  : sitedeki ad ve /bakim/<slug> adresi
//   lead        : bitkinin kendini tanıttığı giriş cümlesi (birinci ağızdan)
//   best        : en iyi konum (a güneşli pencere önü, b aydınlık oda, c loş köşe, d yalnız lamba)
//   lightShort, height, level : kapak ve 2. sayfadaki kısa bilgiler
//   origin, family, speed     : 2. sayfadaki kimlik
//   likes, dislikes           : 4. sayfadaki Severim / Sevmem kutuları
//   firstDays   : (isteğe bağlı) 3. sayfadaki alışma notu
//   figure      : (isteğe bağlı) 2. sayfada kimlik yerine çizim

export const plants = {
  'monstera deliciosa': {
    name: 'Deve Tabanı', slug: 'deve-tabani', best: 'b', figure: 'monstera',
    lead: 'Ormanların gölgesinde, ağaçlara tutunarak ışığa doğru tırmanan bir bitkiyim. Artık sizin evinizde büyüyeceğim.',
    lightShort: 'Bol, dolaylı', height: '2–3 metre', level: 'Orta zorluk',
    origin: 'Meksika ve Orta Amerika ormanları', family: 'Yılanyastığıgiller (Araceae)', speed: 'Orta, yazın hızlanır',
    likes: 'Sabah güneşi, tül perdenin süzdüğü ışık, gün boyu aydınlık bir oda.',
    dislikes: 'Öğle güneşi: yapraklarımda kuru, kahverengi lekeler bırakır. Penceresiz köşeler.',
  },
  'dracaena trifasciata': {
    name: 'Paşa Kılıcı', slug: 'pasa-kilici', best: 'b',
    lead: 'Az suyla, az ışıkla yetinirim. Beni birkaç hafta unutsanız bile dimdik beklerim.',
    lightShort: 'Az ışığa dayanır', height: '60–120 cm', level: 'Çok kolay',
    origin: 'Batı Afrika', family: 'Kuşkonmazgiller (Asparagaceae)', speed: 'Yavaş',
    likes: 'Güneş vurmayan aydınlık bir oda, tamamen kuruyan toprak, kuru ev havası.',
    dislikes: 'Islak toprak, yapraklarımın ortasında biriken su, hiç gün ışığı almayan odalar.',
  },
  'zamioculcas zamiifolia': {
    name: 'Zamia', slug: 'zamia', best: 'b',
    lead: 'Parlak yapraklarım cilasız böyle. Toprağın altındaki yumrularımda su saklarım, susuzluğa kolayca dayanırım.',
    lightShort: 'Az ışığa dayanır', height: '60–90 cm', level: 'Çok kolay',
    origin: 'Doğu Afrika', family: 'Yılanyastığıgiller (Araceae)', speed: 'Yavaş',
    likes: 'Dolaylı ışık alan aydınlık bir köşe, iyice kuruyan toprak, nemli bezle silinmek.',
    dislikes: 'Öğle güneşi, sürekli ıslak toprak, yaprak parlatıcılar.',
  },
  'schefflera arboricola': {
    name: 'Şeflera', slug: 'seflera', best: 'b',
    lead: 'Yaprakçıklarım şemsiye telleri gibi dizilir. Budanmayı severim; boyumu ve biçimimi siz belirlersiniz.',
    lightShort: 'Bol, dolaylı', height: '1–2,5 metre', level: 'Kolay',
    origin: 'Tayvan ve Hainan adası', family: 'Aralyagiller (Araliaceae)', speed: 'Orta',
    likes: 'Doğu ya da batı penceresinin yakını, hep aynı yerde durmak.',
    dislikes: 'Ani yer değişikliği, soğuk cereyan, 12 °C’nin altı.',
  },
  'dypsis lutescens': {
    name: 'Areka Palmiyesi', slug: 'areka-palmiyesi', best: 'b',
    lead: 'Dipten çıkan ince gövdelerim ve kemer gibi eğilen yapraklarımla odanıza tropik bir esinti getiririm.',
    lightShort: 'Bol ışık', height: '1,8–2,5 metre', level: 'Orta zorluk',
    origin: 'Madagaskar', family: 'Palmiyegiller (Arecaceae)', speed: 'Orta',
    likes: 'Tül perdeli pencerenin yakını, nemli hava, dinlenmiş su.',
    dislikes: 'Camdan vuran sert güneş, kalorifer ve klima havası, kireçli su, uzun süre loş kalmak.',
  },
  'spathiphyllum wallisii': {
    name: 'Barış Çiçeği', slug: 'baris-cicegi', best: 'b',
    lead: 'Susadığımda yapraklarımı indirip size haber veririm; su alınca birkaç saatte yeniden doğrulurum.',
    lightShort: 'Orta, dolaylı', height: '40–80 cm', level: 'Kolay',
    origin: 'Kolombiya ve Venezuela', family: 'Yılanyastığıgiller (Araceae)', speed: 'Orta',
    likes: 'Kuzey ya da doğu penceresinin yakını, nemli hava, aydınlık bir banyo.',
    dislikes: 'Doğrudan güneş: yapraklarımı sarartır. Klima üflemesi, kireçli su.',
  },
  'yucca elephantipes': {
    name: 'Yucca', slug: 'yucca', best: 'a',
    lead: 'Kalın gövdemde su saklarım. Evin en aydınlık köşesini bana verirseniz yıllarca dimdik dururum.',
    lightShort: 'Bol, güneşli', height: '1,5–3 metre', level: 'Kolay',
    origin: 'Meksika ve Orta Amerika', family: 'Kuşkonmazgiller (Asparagaceae)', speed: 'Yavaş',
    likes: 'Güney ya da batı penceresinin önü, kuru hava, iyice kuruyan toprak.',
    dislikes: 'Islak toprak, loş köşeler, 8–10 °C’nin altında kalmak.',
  },
  'dracaena marginata': {
    name: 'Dracaena Marginata', slug: 'dracaena-marginata', best: 'b',
    lead: 'İnce gövdelerimin tepesinde kızıl kenarlı yapraklarım var. Az yer kaplarım, yavaş ama zarif büyürüm.',
    lightShort: 'Bol, dolaylı', height: '1,5–2,5 metre', level: 'Kolay',
    origin: 'Madagaskar', family: 'Kuşkonmazgiller (Asparagaceae)', speed: 'Yavaş',
    likes: 'Doğu penceresinin yakını, aydınlık bir oda, dinlenmiş ya da filtrelenmiş su.',
    dislikes: 'Öğle güneşi, kireçli musluk suyu, soğuk cereyan.',
  },
  "dracaena fragrans 'compacta'": {
    name: 'Dracaena Compacta', slug: 'dracaena-compacta', best: 'b',
    lead: 'Koyu yeşil yapraklarım ananas tepesi gibi sık dizilir. Ofis ışığında bile yıllarca derli toplu kalırım.',
    lightShort: 'Orta, dolaylı', height: '60–150 cm', level: 'Çok kolay',
    origin: 'Tropikal Afrika', family: 'Kuşkonmazgiller (Asparagaceae)', speed: 'Çok yavaş',
    likes: 'Orta dolaylı ışık, kuzey cepheli odalar, filtrelenmiş su.',
    dislikes: 'Doğrudan güneş, yaprak demetimde biriken su, klima üflemesi.',
  },
  'epipremnum aureum': {
    name: 'Potos Sarmaşığı', slug: 'potos-sarmasigi', best: 'b',
    lead: 'Dallarımı raftan sarkıtabilir ya da duvarda gezdirebilirsiniz. Ev bitkilerinin en uysallarındanım.',
    lightShort: 'Orta, dolaylı', height: '2–3 metre', level: 'Çok kolay',
    origin: 'Güney Pasifik adaları', family: 'Yılanyastığıgiller (Araceae)', speed: 'Hızlı',
    likes: 'Aydınlık bir salon, yüksek bir raf, nemli bir banyo.',
    dislikes: 'Öğle güneşi: ince yapraklarımı yakar. Sürekli ıslak toprak, 12 °C’nin altı.',
  },
  'strelitzia nicolai': {
    name: 'Starliçe', slug: 'starlice', best: 'a',
    lead: 'Muz yaprağını andıran dev yapraklarım zamanla yarılır. Bu benim doğam; rüzgâr yapraklarımdan böyle geçer.',
    lightShort: 'Bol, güneşli', height: '2–3 metre', level: 'Orta zorluk',
    origin: 'Güney Afrika', family: 'Cennetkuşugiller (Strelitziaceae)', speed: 'Orta, yazın hızlanır',
    likes: 'Evin en aydınlık köşesi, sabah ya da akşam güneşi, nemli hava.',
    dislikes: 'Kuru klima havası, kireçli su, 13 °C’nin altı.',
  },
  alocasia: {
    name: 'Fil Kulağı', slug: 'fil-kulagi', best: 'b',
    lead: 'Ok biçimli iri yapraklarım uzun saplarda yükselir. Sıcağı ve nemi severim; kışın biraz dinlenebilirim.',
    lightShort: 'Bol, dolaylı', height: '1–2 metre', level: 'Özen ister',
    origin: 'Güneydoğu Asya', family: 'Yılanyastığıgiller (Araceae)', speed: 'Yazın hızlı, kışın durgun',
    likes: 'Doğu penceresinin önü, tül perdeli aydınlık oda, sıcak ve nemli hava.',
    dislikes: 'Öğle güneşi, cereyan, 15 °C’nin altı.',
    firstDays: 'Yeni yaprak açarken en eski yaprağımı sarartabilirim; bu olağandır. İlk haftalarda sıcak ve aydınlık bir yerde dinlenmeme izin verin.',
  },
  'ficus lyrata': {
    name: 'Keman Yapraklı Kauçuk', slug: 'keman-yaprakli-kaucuk', best: 'b',
    lead: 'Keman biçimli, deri gibi yapraklarım var. Alıştığım düzeni severim: bana bir yer seçin, orada kalayım.',
    lightShort: 'Bol ışık', height: '2–3 metre', level: 'Orta zorluk',
    origin: 'Batı Afrika', family: 'Dutgiller (Moraceae)', speed: 'Orta',
    likes: 'Büyük bir doğu penceresinin yakını, düzenli aralıklarla su.',
    dislikes: 'Yerimin değişmesi, kapı önü cereyanı, kalorifer ve klima yanı.',
    firstDays: 'İlk haftalarda birkaç yaprak dökebilirim; taşınmaya verdiğim olağan bir tepki. Yerimi değiştirmeyin, fazladan su vermeyin.',
  },
  'pachira aquatica': {
    name: 'Pachira Para Ağacı', slug: 'pachira-para-agaci', best: 'b',
    lead: 'Örgülü gövdemin üstünde el gibi açılan yapraklar taşırım. Bereketin simgesi sayılırım.',
    lightShort: 'Bol, dolaylı', height: '1,5–2,5 metre', level: 'Kolay',
    origin: 'Orta ve Güney Amerika', family: 'Ebegümecigiller (Malvaceae)', speed: 'Orta',
    likes: 'Doğu penceresinin yakını, aydınlık bir salon, hep aynı yerde durmak.',
    dislikes: 'Suda bekleyen toprak, ani yer değişikliği, 12 °C’nin altı.',
  },
}
