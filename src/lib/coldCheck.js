import { SAME_DAY_CUTOFF } from '../data/products.js'

// Soğuk hava kontrolü: seçilen ilin 10 günlük tahminine bakıp bitki için güvenli kargo gününü bulur.
// Tahmin: MET Norway (api.met.no), ücretsizdir ve üyelik istemez; kaynağın sayfada yazılması şarttır (CC BY 4.0).
// Servise yalnızca il merkezinin konumu gönderilir, müşteriye ait bilgi gönderilmez.
// Eşikler dışarıdaki en düşük sıcaklıktır (°C) ve ihtiyatlı bir tahmindir; gerçek gönderilerle ayarlanabilir.
export const COOL = 5 // altı serin: gönderilir, müşteri uyarılır
export const FROST = 0 // altı don: başka gün önerilir
const TRANSIT = 3 // kargoda en fazla iş günü ("1–3 iş günü")
const SHOWN = 5 // gösterilecek kargo günü sayısı

// Bitki soğuktan yalnızca bu aylarda etkilenir: ekim–nisan
export const coldSeason = (d = new Date()) => d.getMonth() >= 9 || d.getMonth() <= 3

export const CITIES = {
  Adana: [37, 35.32], Adıyaman: [37.76, 38.28], Afyonkarahisar: [38.76, 30.54], Ağrı: [39.72, 43.05], Aksaray: [38.37, 34.04], Amasya: [40.65, 35.83], Ankara: [39.93, 32.86], Antalya: [36.89, 30.71], Ardahan: [41.11, 42.7], Artvin: [41.18, 41.82], Aydın: [37.85, 27.85],
  Balıkesir: [39.65, 27.88], Bartın: [41.63, 32.34], Batman: [37.88, 41.13], Bayburt: [40.26, 40.23], Bilecik: [40.14, 29.98], Bingöl: [38.88, 40.5], Bitlis: [38.4, 42.11], Bolu: [40.73, 31.61], Burdur: [37.72, 30.29], Bursa: [40.19, 29.06], Çanakkale: [40.15, 26.41], Çankırı: [40.6, 33.61], Çorum: [40.55, 34.95],
  Denizli: [37.78, 29.09], Diyarbakır: [37.91, 40.24], Düzce: [40.84, 31.16], Edirne: [41.68, 26.56], Elazığ: [38.68, 39.22], Erzincan: [39.75, 39.49], Erzurum: [39.9, 41.27], Eskişehir: [39.78, 30.52], Gaziantep: [37.07, 37.38], Giresun: [40.91, 38.39], Gümüşhane: [40.46, 39.48], Hakkâri: [37.57, 43.74], Hatay: [36.2, 36.16],
  Iğdır: [39.92, 44.05], Isparta: [37.76, 30.55], İstanbul: [41.01, 28.98], İzmir: [38.42, 27.14], Kahramanmaraş: [37.58, 36.93], Karabük: [41.2, 32.62], Karaman: [37.18, 33.22], Kars: [40.61, 43.1], Kastamonu: [41.39, 33.78], Kayseri: [38.73, 35.48], Kilis: [36.72, 37.12], Kırıkkale: [39.85, 33.51], Kırklareli: [41.74, 27.22], Kırşehir: [39.15, 34.16], Kocaeli: [40.77, 29.94], Konya: [37.87, 32.48], Kütahya: [39.42, 29.98],
  Malatya: [38.35, 38.31], Manisa: [38.61, 27.43], Mardin: [37.31, 40.74], Mersin: [36.8, 34.63], Muğla: [37.22, 28.36], Muş: [38.73, 41.49], Nevşehir: [38.62, 34.71], Niğde: [37.97, 34.68], Ordu: [40.98, 37.88], Osmaniye: [37.07, 36.25], Rize: [41.02, 40.52], Sakarya: [40.77, 30.4], Samsun: [41.29, 36.33], Siirt: [37.93, 41.94], Sinop: [42.03, 35.15], Sivas: [39.75, 37.02],
  Şanlıurfa: [37.16, 38.79], Şırnak: [37.52, 42.46], Tekirdağ: [40.98, 27.51], Tokat: [40.31, 36.55], Trabzon: [41, 39.72], Tunceli: [39.11, 39.55], Uşak: [38.68, 29.41], Van: [38.5, 43.38], Yalova: [40.65, 29.27], Yozgat: [39.82, 34.81], Zonguldak: [41.45, 31.79],
}

// Bütün hesap Türkiye saatiyle (UTC+3) yapılır; yurt dışından bakanda da aynı gün çıkar.
const HOUR = 36e5
const DAY = 24 * HOUR
const TR = 3 * HOUR
const midnight = (ms) => Math.floor((ms + TR) / DAY) * DAY - TR // o günün Türkiye'deki 00.00'ı
// Tarihi sabit resmî tatiller; dini bayramlar her yıl değiştiği için burada yoktur.
const HOLIDAYS = ['01-01', '04-23', '05-01', '05-19', '07-15', '08-30', '10-29']
const workday = (ms) => {
  const d = new Date(ms + TR)
  return d.getUTCDay() % 6 !== 0 && !HOLIDAYS.includes(d.toISOString().slice(5, 10))
}
const later = (ms, n) => { while (n > 0) { ms += DAY; if (workday(ms)) n-- } return ms }

// Bugün verilen siparişin günleri: kargoya verilme günü ve 1–3 iş günlük varış aralığı.
export function orderDates(now = Date.now()) {
  const [h, m = 0] = SAME_DAY_CUTOFF.split('.').map(Number)
  let ship = midnight(now)
  if (!workday(ship) || now >= ship + h * HOUR + m * 6e4) ship = later(ship, 1)
  return { now, ship, from: later(ship, 1), to: later(ship, TRANSIT) }
}

// series: [[zaman (ms), sıcaklık]…]. Her kargo günü için yoldaki en düşük sıcaklığı bulur.
export function shipDays(series, now = Date.now()) {
  const [h, m = 0] = SAME_DAY_CUTOFF.split('.').map(Number)
  const cutoff = h * HOUR + m * 6e4
  const end = series.at(-1)?.[0] ?? 0
  let day = midnight(now)
  if (!workday(day) || now >= day + cutoff) day = later(day, 1)
  const days = []
  while (days.length < SHOWN) {
    const until = later(day, TRANSIT) + 18 * HOUR
    if (until > end) break
    const temps = series.filter(([t]) => t >= day + cutoff && t <= until).map(([, v]) => v)
    if (!temps.length) break
    const low = Math.min(...temps)
    // Donda aşağı yuvarlanır: −0,3 derece "0" değil "−1" yazar
    days.push({ day, min: low < FROST ? Math.floor(low) : Math.round(low), level: low < FROST ? 'don' : low < COOL ? 'serin' : 'iyi' })
    day = later(day, 1)
  }
  return days
}

// Don yoksa ilk gün; varsa don olmayan en yakın gün. Hiçbiri uygun değilse pick boş kalır.
export const advise = (days) => ({ first: days[0], pick: days.find((d) => d.level !== 'don') })

const cache = new Map()
export async function forecast(city) {
  const hit = cache.get(city)
  if (hit && Date.now() - hit.at < HOUR) return hit.series
  const [lat, lon] = CITIES[city]
  const res = await fetch(`https://api.met.no/weatherapi/locationforecast/2.0/compact?lat=${lat}&lon=${lon}`, { signal: AbortSignal.timeout?.(12000) })
  if (!res.ok) throw new Error(`Hava tahmini: ${res.status}`)
  const series = (await res.json()).properties.timeseries.map((x) => [Date.parse(x.time), x.data.instant.details.air_temperature])
  cache.set(city, { at: Date.now(), series })
  return series
}

const part = (ms, o) => new Date(ms).toLocaleDateString('tr-TR', { timeZone: 'Europe/Istanbul', ...o })
export const longDay = (ms) => part(ms, { day: 'numeric', month: 'long', weekday: 'long' })
// "25–29 Aralık" ya da "30 Aralık – 4 Ocak"
export const dayRange = (a, b) => {
  const dm = (ms) => part(ms, { day: 'numeric', month: 'long' })
  const same = part(a, { month: 'long' }) === part(b, { month: 'long' })
  return same ? `${part(a, { day: 'numeric' })}–${dm(b)}` : `${dm(a)} – ${dm(b)}`
}
export const shortDay = (ms) => [part(ms, { weekday: 'short' }), part(ms, { day: 'numeric' })]
export const deg = (n) => `${n < 0 ? '−' : ''}${Math.abs(n)} °C`
