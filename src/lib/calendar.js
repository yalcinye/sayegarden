// Bakım takvimi: telefonun takvimine eklenen .ics dosyası.
// - Su haznesi kontrolü: bitkinin bakım rehberindeki hafta aralığıyla, iki yıl boyunca tekrar eder.
// - Sıvı besin: ilk 3 ay yok (toprakta 12 ay etkili yavaş salınımlı gübre var); sonra yalnızca Mart–Eylül arası,
//   2 ayda bir. İlk yıl etiket dozunun 1/4'ü, sonra 1/2'si. Konsantre besin asla hazneye doğrudan dökülmez.

const pad = (n) => String(n).padStart(2, '0')
const day = (d) => `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}`
const stamp = (d) => `${d.getUTCFullYear()}${pad(d.getUTCMonth() + 1)}${pad(d.getUTCDate())}T${pad(d.getUTCHours())}${pad(d.getUTCMinutes())}00Z`
const esc = (s) => s.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\n/g, '\\n')
// RFC 5545: satırlar 75 baytı geçmesin
const fold = (line) => {
  const out = []
  let cur = ''
  for (const ch of line) {
    if (new TextEncoder().encode(cur + ch).length > 74) { out.push(cur); cur = ' ' + ch } else cur += ch
  }
  return [...out, cur].join('\r\n')
}
const addMonths = (d, m) => new Date(d.getFullYear(), d.getMonth() + m, d.getDate())

// today verilirse (Bitkilerim) bitkinin geldiği günden hesaplanır, geçmiş tarihler atılır.
export function feedDates(from = new Date(), today = from) {
  const start = new Date(from.getFullYear(), from.getMonth(), from.getDate())
  const res = []
  let next = addMonths(start, 3)
  const end = addMonths(today, 27)
  while (next < end) {
    const m = next.getMonth() + 1
    if (m >= 3 && m <= 9) {
      res.push({ date: next, dose: next < addMonths(start, 12) ? '1/4' : '1/2', part: next < addMonths(start, 12) ? 'dörtte biri' : 'yarısı' })
      next = addMonths(next, 2)
    } else {
      next = new Date(m > 9 ? next.getFullYear() + 1 : next.getFullYear(), 2, 1) // sonraki 1 Mart
    }
  }
  return res.filter((f) => f.date >= new Date(today.getFullYear(), today.getMonth(), today.getDate()))
}

export function careCalendar(name, weeks = 4, from = new Date(), { next, since } = {}) {
  const now = stamp(new Date())
  const uid = (k) => `${k}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}@sayeplant`
  const first = next || new Date(from.getFullYear(), from.getMonth(), from.getDate() + weeks * 7)
  const ev = (k, d, title, desc, extra = []) => [
    'BEGIN:VEVENT', `UID:${uid(k)}`, `DTSTAMP:${now}`,
    `DTSTART;VALUE=DATE:${day(d)}`, `DTEND;VALUE=DATE:${day(new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1))}`,
    ...extra,
    `SUMMARY:${esc(title)}`, `DESCRIPTION:${esc(desc)}`,
    'BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${esc(title)}`, 'TRIGGER:PT10H', 'END:VALARM',
    'END:VEVENT',
  ]
  const lines = [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Saye Plant//Bakim Takvimi//TR', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH',
    `X-WR-CALNAME:${esc(`${name} bakımı`)}`,
    ...ev('su', first, `💧 ${name}: su haznesine bakın`,
      `Dolum ağzının hilal kapağını kaldırın; hazne boşsa oda sıcaklığında suyla doldurun. Hâlâ su varsa bir sonraki hatırlatmayı bekleyin.\nBakım rehberi: https://sayegarden.vercel.app/bakim\nBir sorun mu var? https://sayegarden.vercel.app/bitki-doktoru`,
      [`RRULE:FREQ=WEEKLY;INTERVAL=${weeks};COUNT=${Math.ceil(104 / weeks)}`]),
    ...feedDates(since || from, from).flatMap((f, i) => ev(`besin${i}`, f.date, `🌱 ${name}: sıvı besin (${f.dose} doz)`,
      `Sıvı besini etiketteki dozun ${f.part} kadar, bir şişede suyla karıştırın, sonra hazneye dökün. Konsantre besini doğrudan hazneye dökmeyin.\nYaprak uçları kahverengileşir ya da toprakta beyaz kabuk görürseniz bir sonraki besini atlayın.\nBesin yalnızca mart–eylül arası verilir.`)),
    'END:VCALENDAR',
  ]
  return lines.map(fold).join('\r\n') + '\r\n'
}

export function downloadCareCalendar(name, weeks, slug = 'bitki', opts) {
  const ics = careCalendar(name, weeks, new Date(), opts)
  const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `saye-${slug}-bakim-takvimi.ics`
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 4000)
}
