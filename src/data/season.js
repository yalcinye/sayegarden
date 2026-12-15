// "Bu ay bitkileriniz": mevsime göre dört kısa bakım notu (su, ışık, besin, dikkat).
// Besin kuralı sitenin planıyla aynıdır: yalnızca mart–eylül arası.
const SEASONS = {
  kis: {
    line: 'Bitkileriniz dinleniyor. Daha az su, daha çok ışık yeter.',
    su: ['Daha seyrek doldurun', 'Günler kısa, bitki yavaş içer. Hazne boşalıp toprak kuruyana kadar bekleyin.'],
    isik: ['Pencereye yaklaştırın', 'Kış güneşi zayıftır. Bitkiyi cama değdirmeden pencereye yaklaştırın, yapraklarının tozunu alın.'],
    besin: ['Besine ara verin', 'Yavaşlayan bitki besini kullanamaz. Mart ayını bekleyin.'],
    dikkat: ['Kaloriferden uzak tutun', 'Sıcak, kuru hava yaprak uçlarını kurutur. Pencere açarken soğuk cereyandan da koruyun.'],
  },
  ilkbahar: {
    line: 'Büyüme başladı. Saksı değiştirmenin ve budamanın tam zamanı.',
    su: ['Hazneye daha sık bakın', 'Yeni yapraklarla birlikte su ihtiyacı da artar. Yine de toprağın kurumasını bekleyin.'],
    isik: ['Güneşe yavaşça alıştırın', 'Güneş güçleniyor. Yerini değiştireceğiniz bitkiyi bir iki haftada, azar azar alıştırın.'],
    besin: ['Besin dönemi başladı', 'Bitkiniz 3 aydan uzun süredir sizdeyse iki ayda bir, suyla seyreltilmiş besin verebilirsiniz.'],
    dikkat: ['Kökleri kontrol edin', 'Kökler saksıya sığmıyorsa bir boy büyüğe geçirmenin en iyi dönemi mart–mayıs arasıdır.'],
  },
  yaz: {
    line: 'En hızlı büyüdükleri aylar. Suyunu ve öğle güneşini takip edin.',
    su: ['Hazne çabuk boşalır', 'Sıcakta bitki daha çok içer. Hazneye her zamankinden biraz daha sık bakın.'],
    isik: ['Öğle güneşinden koruyun', 'Camın arkasındaki sert güneş yaprakları yakar. Bir tül perde ya da bir iki adım geri çekmek yeter.'],
    besin: ['Besine devam', 'İki ayda bir, suyla seyreltilmiş besin verin. Konsantre besini hazneye doğrudan dökmeyin.'],
    dikkat: ['Klima üflemesin', 'Soğuk ve kuru hava yaprak uçlarını kurutur. Tatile çıkmadan önce hazneyi doldurun.'],
  },
  sonbahar: {
    line: 'Günler kısalıyor. Bitkileriniz yavaşlarken siz de yavaşlayın.',
    su: ['Araları açın', 'Hazne daha geç boşalmaya başlar. Toprak kurumadan doldurmayın.'],
    isik: ['Yerini gözden geçirin', 'Güneş alçalıyor. Yazın geri çektiğiniz bitkileri yeniden pencereye yaklaştırın.'],
    besin: ['Son besin eylülde', 'Ekimden itibaren besine ara verin, mart ayında yeniden başlayın.'],
    dikkat: ['Kalorifer mevsimi geliyor', 'Petekler yanmadan önce yanında duran bitkilere yeni bir yer bulun.'],
  },
}

export const seasonKey = (month) => (month <= 1 || month === 11 ? 'kis' : month <= 4 ? 'ilkbahar' : month <= 7 ? 'yaz' : 'sonbahar')
export function seasonNow(d = new Date()) {
  const m = d.getMonth()
  return { key: seasonKey(m), month: d.toLocaleDateString('tr-TR', { month: 'long' }).replace(/^./, (c) => c.toLocaleUpperCase('tr-TR')), ...SEASONS[seasonKey(m)] }
}
