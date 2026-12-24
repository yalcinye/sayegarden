import { supabase } from './supabase.js'
import { shrinkPhoto } from './photo.js'

// İlk gün fotoğrafı: veritabanı kurulumu supabase/ilk-gun-fotografi.sql dosyasındadır.
export const FIRST_DAY_BUCKET = 'ilk-gun'
export const LIMIT_HOURS = 48
const HOUR = 36e5

const ERRORS = {
  siparis_no: 'Sipariş numarasını kontrol edin.',
  ad: 'Adınızı ve soyadınızı yazın.',
  tarih: 'Geliş gününü kontrol edin.',
  cok_fazla: 'Bugün bu sipariş için çok fazla deneme yapıldı. Yarın yeniden deneyin ya da bize yazın.',
}
export class FirstDayError extends Error {}

// Fotoğrafı küçültür, kayıt açar, yükler. Fotoğrafın alındığı anı döndürür.
export async function sendFirstDay({ order, name, arrived, file }) {
  if (!supabase) throw new FirstDayError('Fotoğraf gönderimi şu an kapalı.')
  let blob
  try { blob = await (await fetch(await shrinkPhoto(file, 1400))).blob() } catch { throw new FirstDayError('Bu dosya açılamadı. Başka bir fotoğraf deneyin.') }
  const start = await supabase.rpc('ilk_gun_basla', { p_order: order, p_name: name, p_arrived: arrived })
  if (start.error) throw new FirstDayError(ERRORS[start.error.message] || 'Şu an gönderilemedi. Bağlantınızı kontrol edip yeniden deneyin.')
  const id = start.data
  const up = await supabase.storage.from(FIRST_DAY_BUCKET).upload(`${id}.jpg`, blob, { contentType: 'image/jpeg' })
  if (up.error) throw new FirstDayError('Fotoğraf yüklenemedi. Bağlantınızı kontrol edip yeniden deneyin.')
  for (let i = 0; i < 3; i++) {
    const end = await supabase.rpc('ilk_gun_bitir', { p_id: id })
    if (!end.error) return new Date(end.data)
  }
  throw new FirstDayError('Fotoğraf yüklenemedi. Bağlantınızı kontrol edip yeniden deneyin.')
}

const dayOf = (d) => Math.floor((new Date(d).getTime() + 3 * HOUR) / (24 * HOUR)) // Türkiye günü
// Teslim saati yazıldıysa tam 48 saat; yoksa müşterinin yazdığı günden sonraki ikinci günün sonuna kadar.
export function onTime(row) {
  const sent = new Date(row.uploaded_at)
  if (row.delivered_at) return sent - new Date(row.delivered_at) <= LIMIT_HOURS * HOUR
  return dayOf(sent) - dayOf(`${row.arrived_on}T12:00:00+03:00`) <= 2
}

// Saklama süresi (yasal metindeki söz): 90 gün. Süresi dolanlar yönetim sayfasında uyarı olarak çıkar, onayla silinir.
export const KEEP_DAYS = 90
export async function oldFirstDay() {
  const limit = new Date(Date.now() - KEEP_DAYS * 24 * HOUR).toISOString()
  const { data } = await supabase.from('first_day_photos').select('id, order_no, customer, created_at, uploaded_at').lt('created_at', limit).order('created_at').limit(1000)
  return data || []
}
// Önce fotoğraf, sonra kayıt silinir: fotoğraf silinemezse kayıt durur ve yeniden denenebilir.
export async function deleteFirstDay(rows) {
  const done = []
  for (let i = 0; i < rows.length; i += 50) {
    const ids = rows.slice(i, i + 50).map((r) => r.id)
    const file = await supabase.storage.from(FIRST_DAY_BUCKET).remove(ids.map((id) => `${id}.jpg`))
    if (file.error) return { ids: done, error: file.error }
    const { data, error } = await supabase.from('first_day_photos').delete().in('id', ids).select('id')
    done.push(...(data || []).map((r) => r.id))
    if (error || data.length < ids.length) return { ids: done, error: error || new Error('eksik') }
  }
  return { ids: done, error: null }
}
