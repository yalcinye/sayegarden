// Hazır bitki setleri. Bitkiler Latince ad + boy ile bulunur;
// Işık uyumu bakım rehberindeki "spots" alanına göre seçildi: bir setin bitkileri aynı köşede mutlu olur.
// Yayında olmayan bitki setten kendiliğinden düşer; ikiden az bitki kalırsa set görünmez.
import { guideFor } from '../lib/plants.js'

const SETS = [
  { id: 'los-kose', title: 'Loş Köşe', scene: 'lamba', bg: ['#DAD5C8', '#C9C2B2'], light: 'Az ışıklı köşeler', text: 'Pencereden uzak köşeleri yeşile çeviren, az ilgiyle yaşayan üçlü.', plants: [['dracaena trifasciata', 'Orta', 0.3], ['zamioculcas zamiifolia', 'Orta', 0.72], ['epipremnum aureum', 'Orta', 0.5]] },
  { id: 'gunesli-pencere', title: 'Güneşli Pencere', scene: 'pencere', bg: ['#F6EBD0', '#EBDBB6'], light: 'Güneş alan pencere önü', text: 'Güneşi seven, gösterişli bir pencere önü. İri yapraklar ve dik çizgiler yan yana.', plants: [['strelitzia nicolai', 'Büyük', 0.34], ['yucca elephantipes', 'Orta', 0.78], ['dracaena trifasciata', 'Orta', 0.56]] },
  { id: 'aydinlik-salon', title: 'Aydınlık Salon', scene: 'tablo', bg: ['#E8ECE2', '#D6DDCD'], light: 'Aydınlık, güneş vurmayan oda', text: 'Salonun boş duvarını dolduran kompozisyon: geniş yaprak, ince gövde, dolgun dal.', plants: [['monstera deliciosa', 'Büyük', 0.36], ['dracaena marginata', 'Orta', 0.8], ['schefflera arboricola', 'Orta', 0.6]] },
  { id: 'patili-ev', title: 'Patili Ev', scene: 'kedi', bg: ['#F3E4D8', '#E6D1C0'], light: 'Aydınlık, güneş vurmayan oda', text: 'İkisi de ASPCA listesine göre kedi ve köpekler için zehirli değil.', plants: [['dypsis lutescens', 'Orta', 0.36], ['pachira aquatica', 'Orta', 0.68]] },
  { id: 'calisma-odasi', title: 'Çalışma Odası', scene: 'lamba', bg: ['#DDE4E4', '#C8D3D3'], light: 'Ofis aydınlığı, az ışık', text: 'Masanın yanında derli toplu duran, kuru ofis havasına dayanan ikili.', plants: [["dracaena fragrans 'compacta'", 'Orta', 0.36], ['zamioculcas zamiifolia', 'Orta', 0.68]] },
]

const key = (p) => (p.latin || '').trim().toLowerCase().replace(/’|‘/g, "'")
export function buildSets(products) {
  return SETS.map((s) => {
    const items = s.plants.map(([latin, size, x]) => {
      // Aynı boyda birden çok paket varsa en uygun fiyatlısı, eşitse listede ilk gelen alınır.
      const p = products.filter((q) => key(q) === latin && q.size === size).sort((a, b) => a.price - b.price)[0]
      return p && { p, x }
    }).filter(Boolean)
    const weeks = Math.min(...items.map((i) => guideFor(i.p)?.weeks ?? 4))
    return { ...s, items, weeks, total: items.reduce((t, i) => t + i.p.price, 0) }
  }).filter((s) => s.items.length >= 2)
}
